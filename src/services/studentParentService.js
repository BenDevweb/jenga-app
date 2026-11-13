
import api from "./api";

const studentParentService = {
  async getMyChildren() {
    const response = await api.get("/studentparents/");

    const data = response.data;

    const associations = Array.isArray(data)
      ? data
      : data.results || [];

    return associations.map((association) => ({
      associationId: association.id,
      studentId:
        typeof association.student === "object"
          ? association.student.id
          : association.student,
      parentId: association.parent,
      student: association.student_details,
    }));
  },
};

export default studentParentService;