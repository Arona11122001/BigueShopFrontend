import React, { useState, useRef } from 'react';
import fileUploadService from '../services/fileUploadService';
import './ImageUpload.css';

const ImageUpload = ({ 
  currentImage, 
  onImageUploaded, 
  onImageDeleted,
  type = 'product',
  disabled = false 
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState(currentImage || null);
  const [error, setError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileSelect = async (file) => {
    if (!file) return;

    setError('');
    
    try {
      // Validation du fichier
      fileUploadService.validateImageFile(file);
      
      // Créer une prévisualisation
      const previewUrl = await fileUploadService.createImagePreview(file);
      setPreview(previewUrl);
      
      // Upload du fichier
      setIsUploading(true);
      const imageUrl = await fileUploadService.uploadImage(file, type);
      
      // Notifier le composant parent
      if (onImageUploaded) {
        onImageUploaded(imageUrl);
      }
      
      setPreview(imageUrl);
    } catch (err) {
      setError(err.message);
      setPreview(currentImage || null);
    } finally {
      setIsUploading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    handleFileSelect(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (disabled) return;
    
    const file = e.dataTransfer.files[0];
    handleFileSelect(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!disabled) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleClick = () => {
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleDeleteImage = async () => {
    if (!preview || disabled) return;

    try {
      setIsUploading(true);
      
      if (currentImage && currentImage.startsWith('http')) {
        await fileUploadService.deleteImage(currentImage);
      }
      
      setPreview(null);
      
      if (onImageDeleted) {
        onImageDeleted();
      }
      
      // Reset du file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="image-upload-container">
      <div 
        className={`image-upload-area ${isDragging ? 'dragging' : ''} ${disabled ? 'disabled' : ''}`}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={handleClick}
      >
        {preview ? (
          <div className="image-preview">
            <img src={preview} alt="Aperçu" className="preview-image" />
            {!disabled && !isUploading && (
              <div className="image-overlay">
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteImage();
                  }}
                  className="delete-image-btn"
                  title="Supprimer l'image"
                >
                  ×
                </button>
                <button 
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleClick();
                  }}
                  className="change-image-btn"
                  title="Changer l'image"
                >
                  📷
                </button>
              </div>
            )}
            {isUploading && (
              <div className="upload-overlay">
                <div className="upload-spinner"></div>
                <span>Upload en cours...</span>
              </div>
            )}
          </div>
        ) : (
          <div className="upload-placeholder">
            {isUploading ? (
              <div className="upload-loading">
                <div className="upload-spinner"></div>
                <span>Upload en cours...</span>
              </div>
            ) : (
              <>
                <div className="upload-icon">📷</div>
                <div className="upload-text">
                  <p>Cliquez ou glissez-déposez une image</p>
                  <small>JPG, JPEG, PNG, GIF, WebP - Max 5MB</small>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,.jfif"
        onChange={handleFileChange}
        style={{ display: 'none' }}
        disabled={disabled || isUploading}
      />

      {error && (
        <div className="upload-error">
          {error}
        </div>
      )}
    </div>
  );
};

export default ImageUpload;