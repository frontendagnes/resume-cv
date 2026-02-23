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
        value={formData.clause || ""}
        onChange={handleChange}
        className="stepClause__textarea"
        rows={8}
      />

      <p className="stepClause__footer-note">
        <span>♦</span> Powyższa treść zostanie dołączona na dole Twojego CV.
        Możesz ją dowolnie edytować.
      </p>
    </div>
  );
}

export default StepClause;
