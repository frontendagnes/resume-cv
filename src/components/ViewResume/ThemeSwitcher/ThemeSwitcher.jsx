import "./ThemeSwitcher.css";

function ThemeSwitcher({ themes, activeId, onChange }) {
  return (
    <div className="theme-switcher">
      {/* <span className="theme-switcher__label">Styl CV:</span> */}
      <div className="theme-switcher__options">
        {themes.map((theme) => (
          <button
            key={theme.id}
            type="button"
            className={`theme-switcher__btn ${activeId === theme.id ? "theme-switcher__btn--active" : ""}`}
            onClick={() => onChange(theme.id)}
          >
            {theme.label}
          </button>
        ))}
      </div>
    </div>
  );
}

export default ThemeSwitcher;
