import { useState, useEffect } from 'react';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';

function DoctorFormModal({ isOpen, onClose, onSubmit, doctor, clinics, specialties, positions, prices }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    gender: '',
    positionId: '',
    roleId: 'R2',
    address: '',
    image: '',
    specialtyId: '',
    clinicId: '',
    priceId: '',
    contentMarkdown: '',
    contentHTML: '',
  });
  const [errors, setErrors] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [imageSourceType, setImageSourceType] = useState('url');

  useEffect(() => {
    if (doctor) {
      setFormData({
        firstName: doctor.firstName || '',
        lastName: doctor.lastName || '',
        email: doctor.email || '',
        password: '',
        phoneNumber: doctor.phoneNumber || doctor.phonenumber || '',
        gender: doctor.gender || '',
        positionId: doctor.positionId || '',
        roleId: doctor.roleId || 'R2',
        address: doctor.address || '',
        image: doctor.image || '',
        specialtyId: doctor.specialties?.[0]?.id || '',
        clinicId: doctor.clinics?.[0]?.id || '',
        priceId: doctor.doctorInfor?.priceId || '',
        contentMarkdown: doctor.markdowns?.[0]?.contentMarkdown || '',
        contentHTML: doctor.markdowns?.[0]?.contentHTML || '',
      });
      setImagePreview(doctor.image || '');
      setImageSourceType(doctor.image ? 'url' : 'file');
    } else {
      setFormData({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phoneNumber: '',
        gender: '',
        positionId: '',
        roleId: 'R2',
        address: '',
        image: '',
        specialtyId: '',
        clinicId: '',
        priceId: '',
        contentMarkdown: '',
        contentHTML: '',
      });
      setImagePreview('');
      setImageSourceType('file');
    }
    setImageFile(null);
    setErrors({});
  }, [doctor, isOpen]);

  // Auto-generate HTML from Markdown when markdown changes
  useEffect(() => {
    if (formData.contentMarkdown) {
      // Simple markdown to HTML conversion (basic)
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
    if (!formData.firstName.trim()) newErrors.firstName = 'Họ là bắt buộc';
    if (!formData.lastName.trim()) newErrors.lastName = 'Tên là bắt buộc';
    if (!formData.email.trim()) {
      newErrors.email = 'Email là bắt buộc';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email không đúng định dạng';
    }
    if (!doctor && !formData.password.trim()) {
      newErrors.password = 'Mật khẩu là bắt buộc';
    } else if (formData.password && formData.password.length < 6) {
      newErrors.password = 'Mật khẩu phải ít nhất 6 ký tự';
    }
    if (!formData.roleId) newErrors.roleId = 'Vai trò là bắt buộc';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateForm()) {
      if (imageFile) {
        const formDataToSend = new FormData();
        formDataToSend.append('image', imageFile);
        formDataToSend.append('firstName', formData.firstName);
        formDataToSend.append('lastName', formData.lastName);
        formDataToSend.append('email', formData.email);
        formDataToSend.append('password', formData.password);
        formDataToSend.append('phoneNumber', formData.phoneNumber);
        formDataToSend.append('gender', formData.gender);
        formDataToSend.append('positionId', formData.positionId);
        formDataToSend.append('roleId', formData.roleId);
        formDataToSend.append('address', formData.address);
        formDataToSend.append('specialtyId', formData.specialtyId);
        formDataToSend.append('clinicId', formData.clinicId);
        formDataToSend.append('priceId', formData.priceId);
        formDataToSend.append('contentMarkdown', formData.contentMarkdown);
        formDataToSend.append('contentHTML', formData.contentHTML);
        onSubmit(formDataToSend, true);
      } else {
        const dataToSend = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          phoneNumber: formData.phoneNumber,
          gender: formData.gender,
          positionId: formData.positionId,
          roleId: formData.roleId,
          address: formData.address,
          specialtyId: formData.specialtyId,
          clinicId: formData.clinicId,
          priceId: formData.priceId,
          contentMarkdown: formData.contentMarkdown,
          contentHTML: formData.contentHTML,
        };
        // Add image URL if provided
        if (formData.image && formData.image.trim() !== '') {
          dataToSend.image = formData.image;
        }
        onSubmit(dataToSend, false);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-white/70 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          {doctor ? 'Chỉnh sửa bác sĩ' : 'Thêm bác sĩ mới'}
        </h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Họ *</label>
              <input
                type="text"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Tên *</label>
              <input
                type="text"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.lastName && <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">
                Mật khẩu {!doctor && '*'}
              </label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={doctor ? 'Để trống nếu không đổi' : 'Nhập mật khẩu'}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Số điện thoại</label>
              <input
                type="tel"
                value={formData.phoneNumber}
                onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Giới tính</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Chọn giới tính</option>
                <option value="M">Nam</option>
                <option value="F">Nữ</option>
                <option value="O">Khác</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Vị trí</label>
              <select
                value={formData.positionId}
                onChange={(e) => setFormData({ ...formData, positionId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Chọn vị trí</option>
                {positions && positions.map((position) => (
                  <option key={position.keyMap} value={position.keyMap}>
                    {position.valueVi}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Vai trò *</label>
              <select
                value={formData.roleId}
                onChange={(e) => setFormData({ ...formData, roleId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="R2">Bác sĩ</option>
                <option value="R1">Admin</option>
                <option value="R3">Bệnh nhân</option>
              </select>
              {errors.roleId && <p className="mt-1 text-sm text-red-500">{errors.roleId}</p>}
            </div>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Địa chỉ</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Địa chỉ"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Chuyên khoa</label>
              <select
                value={formData.specialtyId}
                onChange={(e) => setFormData({ ...formData, specialtyId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Chọn chuyên khoa</option>
                {specialties && specialties.map((specialty) => (
                  <option key={specialty.id} value={specialty.id}>
                    {specialty.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block mb-1 text-sm font-medium text-gray-700">Phòng khám</label>
              <select
                value={formData.clinicId}
                onChange={(e) => setFormData({ ...formData, clinicId: e.target.value })}
                className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Chọn phòng khám</option>
                {clinics && clinics.map((clinic) => (
                  <option key={clinic.id} value={clinic.id}>
                    {clinic.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block mb-1 text-sm font-medium text-gray-700">Giá khám</label>
            <select
              value={formData.priceId}
              onChange={(e) => setFormData({ ...formData, priceId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Chọn giá khám</option>
              {prices && prices.map((price) => (
                <option key={price.keyMap} value={price.keyMap}>
                  {price.valueVi}
                </option>
              ))}
            </select>
          </div>

          <div className="border-t pt-4 mt-4">
            <h4 className="text-base font-semibold text-gray-900 mb-4">Giới thiệu bác sĩ</h4>
            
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
              <label className="block mb-1 text-sm font-medium text-gray-700">Ảnh bác sĩ</label>
              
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
                    placeholder="URL ảnh bác sĩ"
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
              {doctor ? 'Cập nhật' : 'Thêm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default DoctorFormModal;
