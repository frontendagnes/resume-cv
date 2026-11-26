function LandingPageHow({ steps }) {
  return (
    <section
      className="landingPage__section landingPage__section--light"
      id="jak-dziala"
    >
      <div className="landingPage__container">
        <div className="landingPage__sectionHeading">
          <span className="landingPage__sectionEyebrow">PROSTO I WYGODNIE</span>
          <h2 className="landingPage__sectionTitle">
            Twoje CV w trzech krokach
          </h2>
          <p className="landingPage__sectionDescription">
            Nie musisz znać się na projektowaniu dokumentów. Wystarczy kilka
            prostych kroków.
          </p>
        </div>
        <div className="landingPage__steps">
          {steps.map((step) => (
            <article
              className="landingPage__step"
              key={step.number}
              data-reveal="up"
            >
              <div className="landingPage__stepNumber">{step.number}</div>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default LandingPageHow;
