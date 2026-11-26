
function LandingPageFunctions({features}) {
  return (
     <section className="landingPage__section" id="funkcje" data-reveal="up">
            <div className="landingPage__container">
              <div className="landingPage__sectionHeading">
                <span className="landingPage__sectionEyebrow">
                  MOŻLIWOŚCI APLIKACJI
                </span>
                <h2 className="landingPage__sectionTitle">
                  Wszystko, czego potrzebujesz do stworzenia CV
                </h2>
                <p className="landingPage__sectionDescription">
                  Praktyczne narzędzia, dzięki którym przygotowanie profesjonalnego
                  dokumentu staje się łatwiejsze.
                </p>
              </div>
              <div className="landingPage__features">
                {features.map((feature) => (
                  <article
                    className="landingPage__feature"
                    key={feature.title}
                    data-reveal="up"
                  >
                    <div className="landingPage__featureIcon">{feature.icon}</div>
                    <h3>{feature.title}</h3>
                    <p>{feature.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </section>
  )
}

export default LandingPageFunctions