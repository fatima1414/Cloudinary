import { useForm } from 'react-hook-form';
import axios from 'axios';
import { useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

function App() {
  const { register, handleSubmit, reset } = useForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [uploadedImages, setUploadedImages] = useState([]);

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage('');

    try {
      // Upload image to Cloudinary
      const formData = new FormData();
      formData.append('file', data.image[0]);
      formData.append('upload_preset', 'ml_default');
      formData.append('folder', 'upload'); 

      const cloudinaryResponse = await axios.post(
        'https://api.cloudinary.com/v1_1/dhni9e4ch/image/upload/',
        formData
      );

      const newImage = {
        name: data.name,
        imageUrl: cloudinaryResponse.data.secure_url,
        id: Date.now() // unique id for each image
      };

      // Save to db.json
      await axios.post('http://localhost:3001/forms', newImage);

      // Add to local state to display in UI
      setUploadedImages(prev => [newImage, ...prev]);
      setMessage('Success! Data saved.');
      reset();
    } catch (error) {
      setMessage('Error: ' + (error.response?.data?.error?.message || 'Check console'));
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container mt-5">
      <div className="row justify-content-center">
        <div className="col-md-8">
          <h2 className="text-center mb-4">Upload Image</h2>
          
          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="mb-3">
              <input
                type="text"
                className="form-control"
                placeholder="Enter name"
                {...register('name', { required: true })}
              />
            </div>

            <div className="mb-3">
              <input
                type="file"
                className="form-control"
                accept="image/*"
                {...register('image', { required: true })}
              />
            </div>

            <button 
              type="submit" 
              className="btn btn-primary w-100"
              disabled={loading}
            >
              {loading ? 'Uploading...' : 'Submit'}
            </button>
          </form>

          {message && (
            <div className={`alert ${message.includes('Error') ? 'alert-danger' : 'alert-success'} mt-3`}>
              {message}
            </div>
          )}

          {/* Display uploaded images */}
          {uploadedImages.length > 0 && (
            <div className="mt-5">
              <h3 className="text-center mb-4">Uploaded Images</h3>
              <div className="row">
                {uploadedImages.map((image) => (
                  <div key={image.id} className="col-md-6 mb-4">
                    <div className="card">
                      <img 
                        src={image.imageUrl} 
                        alt={image.name}
                        className="card-img-top"
                        style={{ height: '250px', objectFit: 'cover' }}
                      />
                     
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;