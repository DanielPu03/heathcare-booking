import { useState, useEffect } from 'react';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import api from '../../config/api';

function ClinicFormModal({ isOpen, onClose, onSubmit, clinic }) {
  const [formData, setFormData] = useState({
    name: '',
    address: '',
    description: '',
    image: '',
    markdownDescription: '',
    contentMarkdown: '',
    contentHTML: '',
  });
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageSourceType, setImageSourceType] = useState('url'); // 'url' or 'file'
  const [schedules, setSchedules] = useState([
    { dayOfWeek: 1, dayName: 'Thứ 2', openTime: '', closeTime: '', isClosed: false },
    { dayOfWeek: 2, dayName: 'Thứ 3', openTime: '', closeTime: '', isClosed: false },
    { dayOfWeek: 3, dayName: 'Thứ 4', openTime: '', closeTime: '', isClosed: false },
    { dayOfWeek: 4, dayName: 'Thứ 5', openTime: '', closeTime: '', isClosed: false },
    { dayOfWeek: 5, dayName: 'Thứ 6', openTime: '', closeTime: '', isClosed: false },
    { dayOfWeek: 6, dayName: 'Thứ 7', openTime: '', closeTime: '', isClosed: false },
    { dayOfWeek: 0, dayName: 'Chủ nhật', openTime: '', closeTime: '', isClosed: false },
  ]);

  useEffect(() => {
    if (clinic) {
      setFormData({
        name: clinic.name || '',
        address: clinic.address || '',
        description: clinic.description || '',
        image: clinic.image || '',
        markdownDescription: clinic.markdowns?.[0]?.description || '',
        contentMarkdown: clinic.markdowns?.[0]?.contentMarkdown || '',
        contentHTML: clinic.markdowns?.[0]?.contentHTML || '',
      });
      setImagePreview(clinic.image || '');
      setImageSourceType(clinic.image ? 'url' : 'file');
      
      // Fetch schedules
      fetchSchedules(clinic.id);
    } else {
      setFormData({
        name: '',
        address: '',
        description: '',
        image: '',
        markdownDescription: '',
        contentMarkdown: '',
        contentHTML: '',
      });
      setImagePreview('');
      setImageSourceType('file');
      // Reset schedules to default
      setSchedules([
        { dayOfWeek: 1, dayName: 'Thứ 2', openTime: '', closeTime: '', isClosed: false },
        { dayOfWeek: 2, dayName: 'Thứ 3', openTime: '', closeTime: '', isClosed: false },
        { dayOfWeek: 3, dayName: 'Thứ 4', openTime: '', closeTime: '', isClosed: false },
        { dayOfWeek: 4, dayName: 'Thứ 5', openTime: '', closeTime: '', isClosed: false },
        { dayOfWeek: 5, dayName: 'Thứ 6', openTime: '', closeTime: '', isClosed: false },
        { dayOfWeek: 6, dayName: 'Thứ 7', openTime: '', closeTime: '', isClosed: false },
        { dayOfWeek: 0, dayName: 'Chủ nhật', openTime: '', closeTime: '', isClosed: false },
      ]);
    }
    setImageFile(null);
    setErrors({});
  }, [clinic, isOpen]);

  const fetchSchedules = async (clinicId) => {
    try {
      const response = await api.get(`/clinic-schedules/clinic/${clinicId}`);
      const fetchedSchedules = response.data.data?.schedules || response.data.schedules || [];
      
      if (fetchedSchedules.length > 0) {
        // Map fetched schedules to our format
        const mappedSchedules = schedules.map(defaultSchedule => {
          const fetched = fetchedSchedules.find(s => s.dayOfWeek === defaultSchedule.dayOfWeek);
          return fetched ? {
            ...defaultSchedule,
            openTime: fetched.openTime || '',
            closeTime: fetched.closeTime || '',
            isClosed: fetched.isClosed || false,
          } : defaultSchedule;
        });
        setSchedules(mappedSchedules);
      }
    } catch (error) {
      console.error('Error fetching schedules:', error);
    }
  };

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
      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Vui lòng chọn file ảnh');
        return;
      }
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Kích thước ảnh không được vượt quá 5MB');
        return;
      }
      setImageFile(file);
      // Create preview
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
    if (!formData.name || !formData.name.trim()) newErrors.name = 'Tên phòng khám là bắt buộc';
    if (!formData.address || !formData.address.trim()) newErrors.address = 'Địa chỉ là bắt buộc';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      // If there's a new image file, submit with FormData
      if (imageFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('image', imageFile);
        formDataToSend.append('name', formData.name);
        formDataToSend.append('address', formData.address);
        formDataToSend.append('description', formData.description);
        formDataToSend.append('markdownDescription', formData.markdownDescription);
        formDataToSend.append('contentMarkdown', formData.contentMarkdown);
        formDataToSend.append('contentHTML', formData.contentHTML);
        formDataToSend.append('schedules', JSON.stringify(schedules));
        onSubmit(formDataToSend, true); // true = has file
      } else {
        // Submit without file
        onSubmit({ ...formData, schedules }, false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {clinic ? 'Chỉnh sửa phòng khám' : 'Thêm phòng khám mới'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Tên phòng khám *</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Địa chỉ *</label>
            <textarea
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={2}
            />
            {errors.address && <p className="mt-1 text-sm text-red-500">{errors.address}</p>}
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
            <h4 className="text-base font-semibold text-gray-900 mb-4">Giới thiệu phòng khám</h4>
            
            <div className="mb-4">
              <label className="block mb-1 text-sm font-medium text-gray-700">Mô tả ngắn</label>
              <input
                type="text"
                value={formData.markdownDescription}
                onChange={(e) => setFormData({ ...formData, markdownDescription: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Mô tả ngắn về phòng khám"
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
              <label className="block mb-1 text-sm font-medium text-gray-700">Ảnh phòng khám</label>
              
              {/* Toggle Tabs */}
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

              {/* URL Input */}
              {imageSourceType === 'url' && (
                <div className="space-y-2">
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => {
                      setFormData({ ...formData, image: e.target.value });
                      setImagePreview(e.target.value);
                    }}
                    placeholder="URL ảnh phòng khám"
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

              {/* File Upload */}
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
          </div>

          {/* Giờ hoạt động */}
          <div className="border-t pt-4">
            <h4 className="text-md font-semibold text-gray-900 mb-3">Giờ hoạt động</h4>
            <div className="space-y-2">
              {schedules.map((schedule, index) => (
                <div key={index} className="flex items-center gap-3 p-2 bg-gray-50 rounded-lg">
                  <div className="w-24 font-medium text-gray-700">{schedule.dayName}</div>
                  <label className="flex items-center gap-1">
                    <input
                      type="checkbox"
                      checked={schedule.isClosed}
                      onChange={(e) => {
                        const newSchedules = [...schedules];
                        newSchedules[index].isClosed = e.target.checked;
                        if (e.target.checked) {
                          newSchedules[index].openTime = '';
                          newSchedules[index].closeTime = '';
                        }
                        setSchedules(newSchedules);
                      }}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-600">Đóng</span>
                  </label>
                  {!schedule.isClosed && (
                    <>
                      <div className="flex items-center gap-1">
                        <select
                          value={schedule.openTime ? schedule.openTime.split(':')[0] : ''}
                          onChange={(e) => {
                            const newSchedules = [...schedules];
                            const minutes = schedule.openTime ? schedule.openTime.split(':')[1] : '00';
                            newSchedules[index].openTime = e.target.value ? `${e.target.value}:${minutes}` : '';
                            setSchedules(newSchedules);
                          }}
                          className="px-2 py-1 border border-gray-200 rounded text-sm w-16"
                        >
                          <option value="">Giờ</option>
                          {Array.from({ length: 24 }, (_, i) => (
                            <option key={i} value={i.toString().padStart(2, '0')}>{i}</option>
                          ))}
                        </select>
                        <select
                          value={schedule.openTime ? schedule.openTime.split(':')[1] : ''}
                          onChange={(e) => {
                            const newSchedules = [...schedules];
                            const hours = schedule.openTime ? schedule.openTime.split(':')[0] : '00';
                            newSchedules[index].openTime = e.target.value ? `${hours}:${e.target.value}` : '';
                            setSchedules(newSchedules);
                          }}
                          className="px-2 py-1 border border-gray-200 rounded text-sm w-16"
                        >
                          <option value="">Phút</option>
                          <option value="00">00</option>
                          <option value="15">15</option>
                          <option value="30">30</option>
                          <option value="45">45</option>
                        </select>
                      </div>
                      <span className="text-gray-500">-</span>
                      <div className="flex items-center gap-1">
                        <select
                          value={schedule.closeTime ? schedule.closeTime.split(':')[0] : ''}
                          onChange={(e) => {
                            const newSchedules = [...schedules];
                            const minutes = schedule.closeTime ? schedule.closeTime.split(':')[1] : '00';
                            newSchedules[index].closeTime = e.target.value ? `${e.target.value}:${minutes}` : '';
                            setSchedules(newSchedules);
                          }}
                          className="px-2 py-1 border border-gray-200 rounded text-sm w-16"
                        >
                          <option value="">Giờ</option>
                          {Array.from({ length: 24 }, (_, i) => (
                            <option key={i} value={i.toString().padStart(2, '0')}>{i}</option>
                          ))}
                        </select>
                        <select
                          value={schedule.closeTime ? schedule.closeTime.split(':')[1] : ''}
                          onChange={(e) => {
                            const newSchedules = [...schedules];
                            const hours = schedule.closeTime ? schedule.closeTime.split(':')[0] : '00';
                            newSchedules[index].closeTime = e.target.value ? `${hours}:${e.target.value}` : '';
                            setSchedules(newSchedules);
                          }}
                          className="px-2 py-1 border border-gray-200 rounded text-sm w-16"
                        >
                          <option value="">Phút</option>
                          <option value="00">00</option>
                          <option value="15">15</option>
                          <option value="30">30</option>
                          <option value="45">45</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>
              ))}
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
              {clinic ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ClinicFormModal;
