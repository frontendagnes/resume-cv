import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getFullCV } from "../../api/cvFunction";

function ViewResume() {
  const [resume, setResume] = useState(null);
  const resumeId = useParams();
  const getFullDocument = async () => {
    try {
      const response = await getFullCV(resumeId.id);
      setResume(response);
    } catch (error) {
      console.log("View Resume", error);
    }
  };
  useEffect(() => {
    getFullDocument();
  }, []);
  useEffect(() => {
    console.log("resume>>", resume);
  }, [resume]);
  return <div>Resume {resumeId.id}</div>;
}

export default ViewResume;
