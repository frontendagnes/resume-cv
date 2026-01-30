// constants.js
function StepClause({ formData, handleChange }) {
  return (
    <div className="stepClause">
      <h3>Klauzula RODO</h3>
      <p className="step__info">
        Możesz edytować treść klauzuli, jeśli pracodawca wymaga specyficznego
        zapisu.
      </p>
      <textarea
        name="clause"
        value={formData.clause || ""} // Jeśli puste, pokazujemy domyślną
        onChange={handleChange}
        className="stepClause__textarea"
        // placeholder={DEFAULT_CLAUSE}
        rows={8}
      />
      <p style={{ fontSize: "0.8rem", color: "#666" }}>
        * Powyższa treść zostanie dołączona na dole Twojego CV. Możesz ją
        dowolnie edytować.
      </p>
    </div>
  );
}

export default StepClause;
