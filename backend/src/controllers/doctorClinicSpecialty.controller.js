const doctorClinicSpecialtyService = require('../services/doctorClinicSpecialty.service');
const { sendResponse } = require('../utils/response');

const getAllDoctorClinicSpecialties = async (req, res) => {
  try {
    const relations = await doctorClinicSpecialtyService.getAllDoctorClinicSpecialties();
    sendResponse(res, 200, true, 'Lấy danh sách thành công', { relations });
  } catch (error) {
    console.error('Error getting doctor clinic specialties:', error);
    sendResponse(res, 500, false, error.message || 'Lỗi server');
  }
};

const getDoctorClinicSpecialtyById = async (req, res) => {
  try {
    const { id } = req.params;
    const relation = await doctorClinicSpecialtyService.getDoctorClinicSpecialtyById(id);
    if (!relation) {
      return sendResponse(res, 404, false, 'Không tìm thấy mối quan hệ');
    }
    sendResponse(res, 200, true, 'Lấy thông tin thành công', { relation });
  } catch (error) {
    console.error('Error getting doctor clinic specialty:', error);
    sendResponse(res, 500, false, error.message || 'Lỗi server');
  }
};

const getRelationsByDoctor = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const relations = await doctorClinicSpecialtyService.getRelationsByDoctor(doctorId);
    sendResponse(res, 200, true, 'Lấy danh sách thành công', { relations });
  } catch (error) {
    console.error('Error getting relations by doctor:', error);
    sendResponse(res, 500, false, error.message || 'Lỗi server');
  }
};

const getRelationsByClinic = async (req, res) => {
  try {
    const { clinicId } = req.params;
    const relations = await doctorClinicSpecialtyService.getRelationsByClinic(clinicId);
    sendResponse(res, 200, true, 'Lấy danh sách thành công', { relations });
  } catch (error) {
    console.error('Error getting relations by clinic:', error);
    sendResponse(res, 500, false, error.message || 'Lỗi server');
  }
};

const createDoctorClinicSpecialty = async (req, res) => {
  try {
    const relation = await doctorClinicSpecialtyService.createDoctorClinicSpecialty(req.body);
    sendResponse(res, 201, true, 'Tạo thành công', { relation });
  } catch (error) {
    console.error('Error creating doctor clinic specialty:', error);
    sendResponse(res, 400, false, error.message || 'Lỗi server');
  }
};

const updateDoctorClinicSpecialty = async (req, res) => {
  try {
    const { id } = req.params;
    const relation = await doctorClinicSpecialtyService.updateDoctorClinicSpecialty(id, req.body);
    sendResponse(res, 200, true, 'Cập nhật thành công', { relation });
  } catch (error) {
    console.error('Error updating doctor clinic specialty:', error);
    sendResponse(res, 400, false, error.message || 'Lỗi server');
  }
};

const deleteDoctorClinicSpecialty = async (req, res) => {
  try {
    const { id } = req.params;
    const result = await doctorClinicSpecialtyService.deleteDoctorClinicSpecialty(id);
    sendResponse(res, 200, true, 'Xóa thành công', { result });
  } catch (error) {
    console.error('Error deleting doctor clinic specialty:', error);
    sendResponse(res, 400, false, error.message || 'Lỗi server');
  }
};

module.exports = {
  getAllDoctorClinicSpecialties,
  getDoctorClinicSpecialtyById,
  getRelationsByDoctor,
  getRelationsByClinic,
  createDoctorClinicSpecialty,
  updateDoctorClinicSpecialty,
  deleteDoctorClinicSpecialty,
};
