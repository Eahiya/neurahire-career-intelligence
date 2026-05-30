import React, { createContext, useContext, useState } from "react";

const ResumeContext = createContext();

export const ResumeProvider = ({ children }) => {
  const [resumeData, setResumeData] = useState(null);
  const [jobDescription, setJobDescription] = useState("");

  const clearResume = () => {
    setResumeData(null);
    setJobDescription("");
  };

  return (
    <ResumeContext.Provider
      value={{ resumeData, setResumeData, jobDescription, setJobDescription, clearResume }}
    >
      {children}
    </ResumeContext.Provider>
  );
};

export const useResume = () => useContext(ResumeContext);
