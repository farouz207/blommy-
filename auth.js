// firebase/auth.js
import { app } from './config.js';
import { 
    getAuth, 
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signInWithPopup,
    GoogleAuthProvider,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    updateProfile,
    sendEmailVerification
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

// Initialisation
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

// Configuration Google
googleProvider.setCustomParameters({
    prompt: 'select_account'
});

class FirebaseAuth {
    // Inscription avec email/mot de passe
    static async signUp(email, password, username) {
        try {
            console.log("🔥 Tentative d'inscription :", email);
            
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;
            
            // Mise à jour du profil
            await updateProfile(user, {
                displayName: username,
                photoURL: `https://ui-avatars.com/api/?name=${encodeURIComponent(username)}&background=667eea&color=fff`
            });

            // Envoi de la vérification email
            await sendEmailVerification(user);

            return {
                success: true,
                user: user,
                message: "Compte créé ! Vérifie ton email."
            };
        } catch (error) {
            console.error("❌ Erreur inscription:", error);
            return {
                success: false,
                error: this.getErrorMessage(error.code),
                code: error.code
            };
        }
    }

    // Connexion email/mot de passe
    static async login(email, password) {
        try {
            console.log("🔥 Tentative de connexion :", email);
            
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            const user = userCredential.user;

            // Vérifier si l'email est vérifié
            if (!user.emailVerified) {
                await sendEmailVerification(user);
                return {
                    success: false,
                    needsVerification: true,
                    message: "Email non vérifié. Nouvel email envoyé."
                };
            }

            return {
                success: true,
                user: user
            };
        } catch (error) {
            console.error("❌ Erreur connexion:", error);
            return {
                success: false,
                error: this.getErrorMessage(error.code),
                code: error.code
            };
        }
    }

    // Connexion Google
    static async loginWithGoogle() {
        try {
            console.log("🔥 Tentative connexion Google");
            
            const result = await signInWithPopup(auth, googleProvider);
            const user = result.user;
            
            return {
                success: true,
                user: user
            };
        } catch (error) {
            console.error("❌ Erreur Google:", error);
            return {
                success: false,
                error: this.getErrorMessage(error.code),
                code: error.code
            };
        }
    }

    // Déconnexion
    static async logout() {
        try {
            await signOut(auth);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: this.getErrorMessage(error.code)
            };
        }
    }

    // Réinitialisation mot de passe
    static async resetPassword(email) {
        try {
            await sendPasswordResetEmail(auth, email);
            return {
                success: true,
                message: "Email de réinitialisation envoyé !"
            };
        } catch (error) {
            return {
                success: false,
                error: this.getErrorMessage(error.code)
            };
        }
    }

    // Vérifier l'état de connexion
    static onAuthStateChange(callback) {
        return onAuthStateChanged(auth, callback);
    }

    // Obtenir l'utilisateur actuel
    static getCurrentUser() {
        return auth.currentUser;
    }

    // Messages d'erreur en français
    static getErrorMessage(errorCode) {
        const messages = {
            'auth/email-already-in-use': 'Cet email est déjà utilisé.',
            'auth/invalid-email': 'Email invalide.',
            'auth/operation-not-allowed': 'Opération non autorisée.',
            'auth/weak-password': 'Mot de passe trop faible (min 6 caractères).',
            'auth/user-disabled': 'Ce compte a été désactivé.',
            'auth/user-not-found': 'Utilisateur non trouvé.',
            'auth/wrong-password': 'Mot de passe incorrect.',
            'auth/too-many-requests': 'Trop de tentatives. Réessaie plus tard.',
            'auth/requires-recent-login': 'Reconnecte-toi pour cette action.',
            'auth/network-request-failed': 'Erreur réseau. Vérifie ta connexion.',
            'auth/popup-closed-by-user': 'Connexion Google annulée.',
            'auth/popup-blocked': 'Popup bloqué. Autorise les popups.'
        };

        return messages[errorCode] || `Erreur: ${errorCode}`;
    }

    // Mettre à jour le profil
    static async updateUserProfile(updates) {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Non connecté');

            await updateProfile(user, updates);
            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Envoyer à nouveau l'email de vérification
    static async resendVerificationEmail() {
        try {
            const user = auth.currentUser;
            if (!user) throw new Error('Non connecté');

            await sendEmailVerification(user);
            return {
                success: true,
                message: "Email de vérification renvoyé !"
            };
        } catch (error) {
            return {
                success: false,
                error: this.getErrorMessage(error.code)
            };
        }
    }
}

export { FirebaseAuth, auth, googleProvider };