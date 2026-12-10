function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Healthcare Booking</h3>
            <p className="text-gray-400">
              Nền tảng đặt lịch khám bệnh trực tuyến uy tín và tiện lợi.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Liên kết</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-white">Về chúng tôi</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Điều khoản</a></li>
              <li><a href="#" className="text-gray-400 hover:text-white">Chính sách bảo mật</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Liên hệ</h4>
            <p className="text-gray-400">
              Email: trunqphu.209@gmail.com<br />
              Hotline: 0832723534
            </p>
          </div>  
        </div>
        <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
          Healthcare Booking
        </div>
      </div>
    </footer>
  );
}

export default Footer;
