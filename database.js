// firebase/database.js
import { app } from './config.js';
import { 
    getFirestore,
    collection,
    doc,
    setDoc,
    getDoc,
    updateDoc,
    deleteDoc,
    addDoc,
    query,
    where,
    orderBy,
    limit,
    onSnapshot,
    serverTimestamp,
    arrayUnion,
    arrayRemove,
    increment
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// Initialisation Firestore
const db = getFirestore(app);

class FirebaseDB {
    // Créer un document utilisateur
    static async createUserDocument(user, additionalData = {}) {
        try {
            const userRef = doc(db, 'users', user.uid);
            const userSnap = await getDoc(userRef);

            if (!userSnap.exists()) {
                await setDoc(userRef, {
                    uid: user.uid,
                    email: user.email,
                    displayName: user.displayName || additionalData.username,
                    photoURL: user.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.displayName || additionalData.username)}&background=667eea&color=fff`,
                    createdAt: serverTimestamp(),
                    lastLogin: serverTimestamp(),
                    gamesPlayed: 0,
                    totalQuestions: 0,
                    isOnline: true,
                    ...additionalData
                });
                console.log("✅ Document utilisateur créé:", user.uid);
            } else {
                await updateDoc(userRef, {
                    lastLogin: serverTimestamp(),
                    isOnline: true
                });
            }

            return { success: true };
        } catch (error) {
            console.error("❌ Erreur création user:", error);
            return { success: false, error: error.message };
        }
    }

    // Mettre à jour le statut en ligne
    static async updateUserStatus(uid, isOnline) {
        try {
            const userRef = doc(db, 'users', uid);
            await updateDoc(userRef, {
                isOnline: isOnline,
                lastSeen: serverTimestamp()
            });
            return { success: true };
        } catch (error) {
            console.error("❌ Erreur mise à jour statut:", error);
            return { success: false, error: error.message };
        }
    }

    // Créer une nouvelle partie
    static async createGame(hostUid, gameData = {}) {
        try {
            const gameCode = this.generateGameCode();
            const gameRef = doc(db, 'games', gameCode);

            const game = {
                code: gameCode,
                host: hostUid,
                players: [hostUid],
                playerNames: {},
                playerAvatars: {},
                status: 'waiting', // waiting, playing, finished
                currentQuestion: null,
                currentQuestionIndex: 0,
                questions: [],
                responses: {},
                settings: {
                    maxPlayers: 10,
                    questionTimer: 60,
                    allowMedia: true,
                    isPrivate: false,
                    ...gameData.settings
                },
                createdAt: serverTimestamp(),
                startedAt: null,
                endedAt: null
            };

            await setDoc(gameRef, game);
            console.log("🎮 Partie créée:", gameCode);

            return {
                success: true,
                gameCode: gameCode,
                gameRef: gameRef
            };
        } catch (error) {
            console.error("❌ Erreur création partie:", error);
            return { success: false, error: error.message };
        }
    }

    // Rejoindre une partie
    static async joinGame(gameCode, userId, userName, userAvatar) {
        try {
            const gameRef = doc(db, 'games', gameCode);
            const gameSnap = await getDoc(gameRef);

            if (!gameSnap.exists()) {
                return { success: false, error: "Partie non trouvée" };
            }

            const game = gameSnap.data();
            
            // Vérifier si la partie est pleine
            if (game.players.length >= game.settings.maxPlayers) {
                return { success: false, error: "Partie pleine" };
            }

            // Vérifier si déjà dans la partie
            if (game.players.includes(userId)) {
                return { success: true, alreadyInGame: true };
            }

            // Ajouter le joueur
            await updateDoc(gameRef, {
                players: arrayUnion(userId),
                [`playerNames.${userId}`]: userName,
                [`playerAvatars.${userId}`]: userAvatar,
                [`responses.${userId}`]: []
            });

            console.log("👤 Joueur ajouté à la partie:", userName);
            return { success: true };
        } catch (error) {
            console.error("❌ Erreur rejoindre partie:", error);
            return { success: false, error: error.message };
        }
    }

    // Quitter une partie
    static async leaveGame(gameCode, userId) {
        try {
            const gameRef = doc(db, 'games', gameCode);
            
            await updateDoc(gameRef, {
                players: arrayRemove(userId),
                [`playerNames.${userId}`]: deleteField(),
                [`playerAvatars.${userId}`]: deleteField(),
                [`responses.${userId}`]: deleteField()
            });

            return { success: true };
        } catch (error) {
            console.error("❌ Erreur quitter partie:", error);
            return { success: false, error: error.message };
        }
    }

    // Ajouter une réponse
    static async addResponse(gameCode, userId, responseData) {
        try {
            const gameRef = doc(db, 'games', gameCode);
            const responseId = Date.now().toString();
            
            const response = {
                id: responseId,
                userId: userId,
                content: responseData.content,
                type: responseData.type, // text, audio, image, video
                mediaUrl: responseData.mediaUrl,
                timestamp: serverTimestamp(),
                likes: 0,
                likedBy: []
            };

            await updateDoc(gameRef, {
                [`responses.${userId}.${responseId}`]: response
            });

            return { success: true, responseId: responseId };
        } catch (error) {
            console.error("❌ Erreur ajout réponse:", error);
            return { success: false, error: error.message };
        }
    }

    // Écouter les changements d'une partie (temps réel)
    static listenToGame(gameCode, callback) {
        const gameRef = doc(db, 'games', gameCode);
        
        return onSnapshot(gameRef, (snapshot) => {
            if (snapshot.exists()) {
                callback({
                    success: true,
                    data: snapshot.data()
                });
            } else {
                callback({
                    success: false,
                    error: "Partie non trouvée"
                });
            }
        }, (error) => {
            callback({
                success: false,
                error: error.message
            });
        });
    }

    // Écouter les messages du chat
    static listenToChat(gameCode, callback) {
        const chatRef = collection(db, 'games', gameCode, 'chat');
        
        return onSnapshot(chatRef, (snapshot) => {
            const messages = [];
            snapshot.forEach((doc) => {
                messages.push({ id: doc.id, ...doc.data() });
            });
            callback(messages);
        });
    }

    // Envoyer un message chat
    static async sendChatMessage(gameCode, userId, userName, message, type = 'text') {
        try {
            const chatRef = collection(db, 'games', gameCode, 'chat');
            
            await addDoc(chatRef, {
                userId: userId,
                userName: userName,
                message: message,
                type: type,
                timestamp: serverTimestamp(),
                readBy: [userId]
            });

            return { success: true };
        } catch (error) {
            console.error("❌ Erreur envoi message:", error);
            return { success: false, error: error.message };
        }
    }

    // Générer un code de partie unique
    static generateGameCode() {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
        let code = '';
        for (let i = 0; i < 6; i++) {
            code += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return code;
    }

    // Rechercher des parties disponibles
    static async findAvailableGames(limit = 10) {
        try {
            const gamesRef = collection(db, 'games');
            const q = query(
                gamesRef,
                where('status', '==', 'waiting'),
                where('settings.isPrivate', '==', false),
                orderBy('createdAt', 'desc'),
                limit(limit)
            );

            const snapshot = await getDocs(q);
            const games = [];
            snapshot.forEach((doc) => {
                games.push({ id: doc.id, ...doc.data() });
            });

            return { success: true, games: games };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Statistiques utilisateur
    static async updateUserStats(userId, stats) {
        try {
            const userRef = doc(db, 'users', userId);
            const updates = {};
            
            if (stats.gamesPlayed) updates.gamesPlayed = increment(stats.gamesPlayed);
            if (stats.totalQuestions) updates.totalQuestions = increment(stats.totalQuestions);
            if (stats.score) updates.score = increment(stats.score);
            
            await updateDoc(userRef, updates);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }
}

// Fonction pour supprimer un champ
const deleteField = () => {};

export { FirebaseDB, db };