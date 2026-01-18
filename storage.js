// firebase/storage.js
import { app } from './config.js';
import { 
    getStorage,
    ref,
    uploadBytes,
    uploadBytesResumable,
    getDownloadURL,
    deleteObject
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// Initialisation Storage
const storage = getStorage(app);

class FirebaseStorage {
    // Uploader un fichier
    static async uploadFile(file, path = 'media') {
        try {
            const timestamp = Date.now();
            const fileName = `${path}/${timestamp}_${file.name}`;
            const storageRef = ref(storage, fileName);
            
            const uploadTask = uploadBytesResumable(storageRef, file);

            return new Promise((resolve, reject) => {
                uploadTask.on('state_changed',
                    (snapshot) => {
                        // Progression
                        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
                        console.log(`📤 Upload: ${progress}%`);
                    },
                    (error) => {
                        console.error("❌ Erreur upload:", error);
                        reject({ success: false, error: error.message });
                    },
                    async () => {
                        // Upload terminé
                        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
                        resolve({
                            success: true,
                            url: downloadURL,
                            path: fileName,
                            name: file.name,
                            type: file.type,
                            size: file.size
                        });
                    }
                );
            });
        } catch (error) {
            console.error("❌ Erreur upload:", error);
            return { success: false, error: error.message };
        }
    }

    // Uploader une image
    static async uploadImage(file, userId) {
        const path = `images/${userId}/${Date.now()}`;
        return this.uploadFile(file, path);
    }

    // Uploader un audio
    static async uploadAudio(file, userId) {
        const path = `audio/${userId}/${Date.now()}`;
        return this.uploadFile(file, path);
    }

    // Uploader une vidéo
    static async uploadVideo(file, userId) {
        const path = `videos/${userId}/${Date.now()}`;
        return this.uploadFile(file, path);
    }

    // Supprimer un fichier
    static async deleteFile(filePath) {
        try {
            const fileRef = ref(storage, filePath);
            await deleteObject(fileRef);
            return { success: true };
        } catch (error) {
            return { success: false, error: error.message };
        }
    }

    // Compresser une image avant upload
    static compressImage(file, maxWidth = 800, quality = 0.8) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            
            reader.onload = (e) => {
                const img = new Image();
                img.src = e.target.result;
                
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;
                    
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }
                    
                    canvas.width = width;
                    canvas.height = height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);
                    
                    canvas.toBlob((blob) => {
                        resolve(new File([blob], file.name, {
                            type: 'image/jpeg',
                            lastModified: Date.now()
                        }));
                    }, 'image/jpeg', quality);
                };
            };
        });
    }
}

export { FirebaseStorage, storage };