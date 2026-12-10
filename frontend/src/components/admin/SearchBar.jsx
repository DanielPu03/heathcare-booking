function SearchBar({ onSearch, placeholder }) {
  return (
    <div className="flex gap-2">
      <input
        type="text"
        placeholder={placeholder || 'Tìm kiếm...'}
        onChange={(e) => onSearch(e.target.value)}
        className="px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
      />
    </div>
  );
}

export default SearchBar;
