// components/AddResumeSteps/StepRenderer.jsx
function StepRenderer({ stepConfig, formHelper }) {
  if (!stepConfig) {
    console.error("StepRenderer: stepConfig is undefined!");
    return <div>Error: Step configuration missing</div>;
  }

  const Component = stepConfig.component;
  const props = stepConfig.getProps(formHelper);

  return <Component {...props} />;
}

export default StepRenderer;