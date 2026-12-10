import { useState, useEffect } from 'react';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';

function SpecialtyFormModal({ isOpen, onClose, onSubmit, specialty }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    status: 'active',
    markdownDescription: '',
    contentMarkdown: '',
    contentHTML: '',
  });
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageSourceType, setImageSourceType] = useState('url');

  useEffect(() => {
    if (specialty) {
      setFormData({
        name: specialty.name || '',
        description: specialty.description || '',
        image: specialty.image || '',
        status: specialty.status || 'active',
        markdownDescription: specialty.markdowns?.[0]?.description || '',
        contentMarkdown: specialty.markdowns?.[0]?.contentMarkdown || '',
        contentHTML: specialty.markdowns?.[0]?.contentHTML || '',
      });
      setImagePreview(specialty.image || '');
      setImageSourceType(specialty.image ? 'url' : 'file');
    } else {
      setFormData({
        name: '',
        description: '',
        image: '',
        status: 'active',
        markdownDescription: '',
        contentMarkdown: '',
        contentHTML: '',
      });
      setImagePreview('');
      setImageSourceType('file');
    }
    setImageFile(null);
    setErrors({});
  }, [specialty, isOpen]);

  // Auto-generate HTML from Markdown when markdown changes
  useEffect(() => {
    if (formData.contentMarkdown) {
      let html = formData.contentMarkdown
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
      setFormData({ ...formData, contentHTML: html });
    }
  }, [formData.contentMarkdown]);

  const handleImageSourceTypeChange = (type) => {
    setImageSourceType(type);
    setImageFile(null);
    if (type === 'url') {
      setFormData({ ...formData, image: '' });
    }
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Vui lòng chọn file ảnh');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('Kích thước ảnh không được vượt quá 5MB');
        return;
      }
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview('');
    setFormData({ ...formData, image: '' });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.name.trim()) newErrors.name = 'Tên chuyên khoa là bắt buộc';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      if (imageFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('image', imageFile);
        formDataToSend.append('name', formData.name);
        formDataToSend.append('description', formData.description);
        formDataToSend.append('markdownDescription', formData.markdownDescription);
        formDataToSend.append('contentMarkdown', formData.contentMarkdown);
        formDataToSend.append('contentHTML', formData.contentHTML);
        onSubmit(formDataToSend, true);
      } else {
        const dataToSend = {
          name: formData.name,
          description: formData.description,
          markdownDescription: formData.markdownDescription,
          contentMarkdown: formData.contentMarkdown,
          contentHTML: formData.contentHTML,
        };
        // Only include image if it has a value
        if (formData.image && formData.image.trim() !== '') {
          dataToSend.image = formData.image;
        }
        onSubmit(dataToSend, false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {specialty ? 'Chỉnh sửa chuyên khoa' : 'Thêm chuyên khoa mới'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Tên chuyên khoa *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Mô tả</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
            />
          </div>

          <div className="border-t pt-4 mt-4">
            <h4 className="text-base font-semibold text-gray-900 mb-4">Giới thiệu chuyên khoa</h4>
            
            <div className="mb-4">
              <label className="block mb-1 text-sm font-medium text-gray-700">Mô tả ngắn</label>
              <input
                type="text"
                value={formData.markdownDescription}
                onChange={(e) => setFormData({ ...formData, markdownDescription: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Mô tả ngắn về chuyên khoa"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Nội dung giới thiệu (Markdown)</label>
              <div data-color-mode="light">
                <MDEditor
                  value={formData.contentMarkdown}
                  onChange={(val) => setFormData({ ...formData, contentMarkdown: val || '' })}
                  height={300}
                  preview="edit"
                  hideToolbar={false}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block mb-1 text-sm font-medium text-gray-700">Ảnh chuyên khoa</label>
              
              <div className="flex gap-2 mb-2">
                <button
                  type="button"
                  onClick={() => handleImageSourceTypeChange('url')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    imageSourceType === 'url'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Nhập URL
                </button>
                <button
                  type="button"
                  onClick={() => handleImageSourceTypeChange('file')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    imageSourceType === 'file'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Upload ảnh
                </button>
              </div>

              {imageSourceType === 'url' && (
                <div className="space-y-2">
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => {
                      setFormData({ ...formData, image: e.target.value });
                      setImagePreview(e.target.value);
                    }}
                    placeholder="URL ảnh chuyên khoa"
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {imagePreview && (
                    <div className="flex items-center gap-4 mt-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                        onError={() => setImagePreview('')}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setFormData({ ...formData, image: '' });
                          setImagePreview('');
                        }}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}
                </div>
              )}

              {imageSourceType === 'file' && (
                <div className="space-y-2">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  {imagePreview && (
                    <div className="flex items-center gap-4 mt-2">
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                      />
                      <button
                        type="button"
                        onClick={handleRemoveImage}
                        className="px-3 py-1 bg-red-600 text-white text-sm rounded hover:bg-red-700 transition-colors"
                      >
                        Xóa ảnh
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Trạng thái</label>
              <select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="active">Hoạt động</option>
                <option value="inactive">Không hoạt động</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              {specialty ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default SpecialtyFormModal;
