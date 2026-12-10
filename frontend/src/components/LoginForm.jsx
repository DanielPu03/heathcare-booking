import { useState } from 'react';
import { Link } from 'react-router-dom';

function LoginForm({ onSubmit }) {
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loginData, setLoginData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(loginData);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      <div className="space-y-4">
        {/* Email */}
        <div>
          <label htmlFor="email" className="block mb-1 text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            id="email"
            type="email"
            placeholder="Email"
            value={loginData.email}
            onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
            className="px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border border-gray-200 rounded-md"
          />
        </div>

        {/* Password */}
        <div>
          <label htmlFor="password" className="block mb-1 text-sm font-medium text-gray-700">
            Mật khẩu
          </label>
          <div className="relative flex items-center mt-1">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              placeholder="Nhập mật khẩu"
              minLength="6"
              value={loginData.password}
              onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
              className="px-3 py-2 focus:ring-blue-600 focus:border-blue-600 block w-full shadow-sm placeholder:text-sm border border-gray-200 rounded-md pr-10"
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
        </div>
      </div>

      {/* Remember me & Forgot password */}
      <div className="flex flex-row justify-between items-center font-medium">
        <label className="flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-600"
          />
          <span className="ml-2 text-sm text-gray-700">Ghi nhớ mật khẩu</span>
        </label>
        <Link to="/forgot-password" className="cursor-pointer text-sm text-blue-600">
          Quên mật khẩu?
        </Link>
      </div>

      {/* Login Button */}
      <button
        type="submit"
        disabled={!loginData.email || !loginData.password}
        className="w-full bg-blue-600 text-white py-2.5 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        Đăng nhập
      </button>
    </form>
  );
}

export default LoginForm;
