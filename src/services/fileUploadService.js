import api from './api';

class FileUploadService {
  // Upload d'une image
  async uploadImage(file, type = 'product') {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);

      const response = await api.post('/upload/image', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.data; // Retourne l'URL de l'image
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de l\'upload de l\'image');
    }
  }

  // Suppression d'une image
  async deleteImage(imageUrl) {
    try {
      const response = await api.delete('/upload/image', {
        params: { url: imageUrl }
      });
      return response.data.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Erreur lors de la suppression de l\'image');
    }
  }

  // Validation d'un fichier avant upload
  validateImageFile(file) {
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.jfif'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (!file) {
      throw new Error('Aucun fichier sélectionné');
    }

    if (file.size > maxSize) {
      throw new Error('Le fichier est trop volumineux (maximum 5MB)');
    }

    if (!allowedTypes.includes(file.type.toLowerCase())) {
      throw new Error('Type de fichier non autorisé. Formats acceptés: JPG, JPEG, PNG, GIF, WebP');
    }

    const fileName = file.name.toLowerCase();
    const hasValidExtension = allowedExtensions.some(ext => fileName.endsWith(ext));
    
    if (!hasValidExtension) {
      throw new Error('Extension de fichier non autorisée');
    }

    return true;
  }

  // Prévisualisation d'une image
  createImagePreview(file) {
    return new Promise((resolve, reject) => {
      if (!file) {
        reject(new Error('Aucun fichier fourni'));
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target.result);
      reader.onerror = (e) => reject(new Error('Erreur lors de la lecture du fichier'));
      reader.readAsDataURL(file);
    });
  }
}

const fileUploadService = new FileUploadService();
export default fileUploadService;