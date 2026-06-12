import axios from "axios";

const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    withCredentials: true,
});


/**
 * @description Generates an interview report by sending the resume file, self description and job description to the backend. Expects an object with keys resumeFile (File object), selfDescription (string) and jobDescription (string)
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile }) => {
    const formData = new FormData();
    formData.append("jobDescription", jobDescription);
    formData.append("selfDescription", selfDescription);
    formData.append("resume", resumeFile);

    const response = await api.post("/api/interview", formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        }
    })

    return response.data;
}

/**
 * @description Get the details of a particular interview report by its ID, expects interviewId as a parameter
 */

export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`);
    return response.data;
}

/**
 * @description get all interview reports of the logged in user
 */

export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/");
    return response.data;
}