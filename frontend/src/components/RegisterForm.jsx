import { useState, useEffect } from 'react';
import { ROLES } from '../config/constants';
import api from '../config/api';

function RegisterForm({ onSubmit }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [genders, setGenders] = useState([]);
  const [registerData, setRegisterData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    firstName: '',
    lastName: '',
    phoneNumber: '',
    gender: '',
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchGenders();
  }, []);

  const fetchGenders = async () => {
    try {
      const response = await api.get('/allcodes?type=GENDER');
      if (response.data && response.data.data && response.data.data.allcodes) {
        const genderData = response.data.data.allcodes;
        if (Array.isArray(genderData)) {
          setGenders(genderData);
        } else {
          setGenders([]);
        }
      } else {
        setGenders([]);
      }
    } catch (error) {
      console.error('Error fetching genders:', error);
      setGenders([]);
    }
  };

  const validateRegisterForm = () => {
    const newErrors = {};
    if (!registerData.firstName) newErrors.firstName = 'Họ là bắt buộc';
    if (!registerData.lastName) newErrors.lastName = 'Tên là bắt buộc';
    if (!registerData.email) newErrors.email = 'Email là bắt buộc';
    if (!registerData.phoneNumber) newErrors.phoneNumber = 'Số điện thoại là bắt buộc';
    if (!registerData.gender) newErrors.gender = 'Giới tính là bắt buộc';
    if (!registerData.password) {
      newErrors.password = 'Mật khẩu là bắt buộc';
    } else if (registerData.password.length < 8) {
      newErrors.password = 'Mật khẩu phải có ít nhất 8 ký tự';
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(registerData.password)) {
      newErrors.password = 'Mật khẩu phải có ít nhất 1 chữ hoa, 1 chữ thường và 1 số';
    }
    if (!registerData.confirmPassword) {
      newErrors.confirmPassword = 'Xác nhận mật khẩu là bắt buộc';
    } else if (registerData.password !== registerData.confirmPassword) {
      newErrors.confirmPassword = 'Mật khẩu không khớp';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validateRegisterForm()) {
      // Remove confirmPassword before sending to backend
      const { confirmPassword, ...dataToSend } = registerData;
      onSubmit({ ...dataToSend, roleId: ROLES.PATIENT });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="space-y-4">
        {/* First Name */}
        <div>
          <label htmlFor="firstName" className="block mb-1 text-sm font-medium text-gray-700">
            Họ
          </label>
          <input
            id="firstName"
            type="text"
            placeholder="Nhập họ"
            value={registerData.firstName}
            onChange={(e) => {
              setRegisterData({ ...registerData, firstName: e.target.value });
              setErrors({ ...errors, firstName: '' });
            }}
            className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border rounded-md ${
              errors.firstName ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.firstName && <p className="mt-1 text-sm text-red-500">{errors.firstName}</p>}
        </div>

        {/* Last Name */}
        <div>
          <label htmlFor="lastName" className="block mb-1 text-sm font-medium text-gray-700">
            Tên
          </label>
          <input
            id="lastName"
            type="text"
            placeholder="Nhập tên"
            value={registerData.lastName}
            onChange={(e) => {
              setRegisterData({ ...registerData, lastName: e.target.value });
              setErrors({ ...errors, lastName: '' });
            }}
            className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border rounded-md ${
              errors.lastName ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.lastName && <p className="mt-1 text-sm text-red-500">{errors.lastName}</p>}
        </div>

        {/* Email */}
        <div>
          <label htmlFor="email" className="block mb-1 text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="Nhập email"
            value={registerData.email}
            onChange={(e) => {
              setRegisterData({ ...registerData, email: e.target.value });
              setErrors({ ...errors, email: '' });
            }}
            className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border rounded-md ${
              errors.email ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
        </div>

        {/* Phone Number */}
        <div>
          <label htmlFor="phoneNumber" className="block mb-1 text-sm font-medium text-gray-700">
            Số điện thoại
          </label>
          <input
            id="phoneNumber"
            type="text"
            placeholder="Nhập số điện thoại"
            value={registerData.phoneNumber}
            onChange={(e) => {
              setRegisterData({ ...registerData, phoneNumber: e.target.value });
              setErrors({ ...errors, phoneNumber: '' });
            }}
            className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border rounded-md ${
              errors.phoneNumber ? 'border-red-500' : 'border-gray-200'
            }`}
          />
          {errors.phoneNumber && <p className="mt-1 text-sm text-red-500">{errors.phoneNumber}</p>}
        </div>

        {/* Gender */}
        <div>
          <label htmlFor="gender" className="block mb-1 text-sm font-medium text-gray-700">
            Giới tính
          </label>
          <select
            id="gender"
            value={registerData.gender}
            onChange={(e) => {
              setRegisterData({ ...registerData, gender: e.target.value });
              setErrors({ ...errors, gender: '' });
            }}
            className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm border rounded-md ${
              errors.gender ? 'border-red-500' : 'border-gray-200'
            }`}
          >
            <option value="">Chọn giới tính</option>
            {genders.map((gender) => (
              <option key={gender.keyMap} value={gender.keyMap}>
                {gender.valueVi}
              </option>
            ))}
          </select>
          {errors.gender && <p className="mt-1 text-sm text-red-500">{errors.gender}</p>}
        </div>

        {/* Password */}
        <div>
          <label htmlFor="registerPassword" className="block mb-1 text-sm font-medium text-gray-700">
            Mật khẩu
          </label>
          <div className="relative flex items-center mt-1">
            <input
              id="registerPassword"
              type={showPassword ? 'text' : 'password'}
              placeholder="Nhập mật khẩu (ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số)"
              minLength="8"
              value={registerData.password}
              onChange={(e) => {
                setRegisterData({ ...registerData, password: e.target.value });
                setErrors({ ...errors, password: '' });
              }}
              className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border rounded-md pr-10 ${
                errors.password ? 'border-red-500' : 'border-gray-200'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2"
            >
              {showPassword ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" stroke="#6B7280" strokeWidth="1.5"/>
                  <path d="M10 4.167C5.833 4.167 2.083 6.667 1 10c1.083 3.333 4.833 5.833 9 5.833s7.917-2.5 9-5.833c-1.083-3.333-4.833-5.833-9-5.833z" stroke="#6B7280" strokeWidth="1.5"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 4.167C5.833 4.167 2.083 6.667 1 10c1.083 3.333 4.833 5.833 9 5.833s7.917-2.5 9-5.833c-1.083-3.333-4.833-5.833-9-5.833z" stroke="#6B7280" strokeWidth="1.5"/>
                  <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" stroke="#6B7280" strokeWidth="1.5"/>
                  <path d="M2.5 2.5l15 15" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              )}
            </button>
          </div>
          {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
        </div>

        {/* Confirm Password */}
        <div>
          <label htmlFor="confirmPassword" className="block mb-1 text-sm font-medium text-gray-700">
            Xác nhận mật khẩu
          </label>
          <div className="relative flex items-center mt-1">
            <input
              id="confirmPassword"
              type={showConfirmPassword ? 'text' : 'password'}
              placeholder="Nhập lại mật khẩu"
              value={registerData.confirmPassword}
              onChange={(e) => {
                setRegisterData({ ...registerData, confirmPassword: e.target.value });
                setErrors({ ...errors, confirmPassword: '' });
              }}
              className={`px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border rounded-md pr-10 ${
                errors.confirmPassword ? 'border-red-500' : 'border-gray-200'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-2"
            >
              {showConfirmPassword ? (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" stroke="#6B7280" strokeWidth="1.5"/>
                  <path d="M10 4.167C5.833 4.167 2.083 6.667 1 10c1.083 3.333 4.833 5.833 9 5.833s7.917-2.5 9-5.833c-1.083-3.333-4.833-5.833-9-5.833z" stroke="#6B7280" strokeWidth="1.5"/>
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                  <path d="M10 4.167C5.833 4.167 2.083 6.667 1 10c1.083 3.333 4.833 5.833 9 5.833s7.917-2.5 9-5.833c-1.083-3.333-4.833-5.833-9-5.833z" stroke="#6B7280" strokeWidth="1.5"/>
                  <path d="M10 12.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z" stroke="#6B7280" strokeWidth="1.5"/>
                  <path d="M2.5 2.5l15 15" stroke="#6B7280" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              )}
            </button>
          </div>
          {errors.confirmPassword && <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>}
        </div>
      </div>

      {/* Register Button */}
      <button
        type="submit"
        disabled={
          !registerData.firstName ||
          !registerData.lastName ||
          !registerData.email ||
          !registerData.phoneNumber ||
          !registerData.gender ||
          !registerData.password ||
          !registerData.confirmPassword
        }
        className="w-full bg-blue-600 text-white py-2.5 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        Đăng ký
      </button>
    </form>
  );
}

export default RegisterForm;
