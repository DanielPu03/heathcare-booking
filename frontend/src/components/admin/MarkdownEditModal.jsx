import { useState, useEffect } from 'react';
import MDEditor from '@uiw/react-md-editor';
import '@uiw/react-md-editor/markdown-editor.css';
import api from '../../config/api';

function MarkdownEditModal({ isOpen, onClose, type, entityId }) {
  const [contentMarkdown, setContentMarkdown] = useState('');
  const [contentHTML, setContentHTML] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && entityId) {
      fetchMarkdown();
    }
  }, [isOpen, entityId]);

  const fetchMarkdown = async () => {
    try {
      let url = '';
      if (type === 'doctor') {
        url = `/markdowns/doctor/${entityId}`;
      } else if (type === 'clinic') {
        url = `/markdowns/clinic/${entityId}`;
      } else if (type === 'specialty') {
        url = `/markdowns/specialty/${entityId}`;
      }

      const response = await api.get(url);
      const markdown = response.data.data?.markdown;
      if (markdown) {
        setContentMarkdown(markdown.contentMarkdown || '');
        setContentHTML(markdown.contentHTML || '');
        setDescription(markdown.description || '');
      }
    } catch (error) {
      console.error('Error fetching markdown:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = {
        contentMarkdown,
        contentHTML,
        description,
      };

      if (type === 'doctor') {
        data.doctorId = entityId;
      } else if (type === 'clinic') {
        data.clinicId = entityId;
      } else if (type === 'specialty') {
        data.specialtyId = entityId;
      }

      await api.post('/markdowns', data);
      alert('Lưu markdown thành công!');
      onClose();
    } catch (error) {
      console.error('Error saving markdown:', error);
      alert('Lưu markdown thất bại. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (contentMarkdown) {
      let html = contentMarkdown
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/`(.*?)`/g, '<code>$1</code>')
        .replace(/\n/g, '<br>');
      setContentHTML(html);
    }
  }, [contentMarkdown]);

  if (!isOpen) return null;

  const getTitle = () => {
    if (type === 'doctor') return 'Sửa giới thiệu bác sĩ';
    if (type === 'clinic') return 'Sửa giới thiệu phòng khám';
    if (type === 'specialty') return 'Sửa giới thiệu chuyên khoa';
    return 'Sửa giới thiệu';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold">{getTitle()}</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-140px)]">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Mô tả ngắn
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Nhập mô tả ngắn..."
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nội dung Markdown
            </label>
            <div data-color-mode="light">
              <MDEditor
                value={contentMarkdown}
                onChange={(val) => setContentMarkdown(val || '')}
                height={400}
                preview="edit"
                hideToolbar={false}
                visibleDragBar={false}
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nội dung HTML (tự động chuyển từ Markdown)
            </label>
            <textarea
              value={contentHTML}
              onChange={(e) => setContentHTML(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 h-32 font-mono"
              placeholder="HTML được tự động tạo từ Markdown..."
              readOnly
            />
          </div>

          <div className="flex justify-end gap-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Đang lưu...' : 'Lưu'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MarkdownEditModal;
