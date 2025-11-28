import "./ValidationErrorMessage.css";
// material-ui
import ErrorIcon from "@mui/icons-material/Error";

function ValidationErrorMessage({ text }) {
  return (
    <div
      className="validationErrorMessage"
      style={text ? { opacity: 1 } : { opacity: 0 }}
    >
      <ErrorIcon fontSize="large" color="error" />
      <p>{text}</p>
    </div>
  );
}

export default ValidationErrorMessage;
