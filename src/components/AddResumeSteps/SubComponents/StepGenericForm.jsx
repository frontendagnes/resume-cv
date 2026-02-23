//mui
import AddIcon from "@mui/icons-material/Add";
import DateRangeIcon from "@mui/icons-material/DateRange";
import BusinessCenterIcon from "@mui/icons-material/BusinessCenter";
//components
import InputField from "../../InputField/InputField";
import ButtonApp from "../../ButtonApp/ButtonApp";
import GenericStepSkills from "./GenericStepSkills";

function GenericEntryForm({
  title,
  draft,
  updateDraft,
  onSave,
  primaryFieldName,
  secondaryFieldName,
  labelPlaceholder,
  secondaryLabelPlaceholder,
  icon,
  editingIndex,
  errors,
  onFieldChange,
}) {
  return (
    <div className="generic-step__form-box">
      <h4 className="generic-step__title">
        {editingIndex > -1
          ? `Edytujesz: ${draft[primaryFieldName]}`
          : `Nowa pozycja: ${title}`}
      </h4>

      <div className="generic-step__inputs">
        <InputField
          name={primaryFieldName}
          label={labelPlaceholder}
          value={draft[primaryFieldName]}
          onChange={(e) => onFieldChange(primaryFieldName, e.target.value)}
          icon={icon}
          error={errors?.[primaryFieldName]}
        />

        <InputField
          name={secondaryFieldName}
          label={secondaryLabelPlaceholder}
          value={draft[secondaryFieldName]}
          onChange={(e) => onFieldChange(secondaryFieldName, e.target.value)}
          icon={<BusinessCenterIcon />}
          error={errors?.[secondaryFieldName]}
        />

        <div className="generic-step__date-group">
          <InputField
            type="date"
            label="Od"
            value={draft.startDate}
            onChange={(e) => updateDraft({ startDate: e.target.value })}
            icon={<DateRangeIcon />}
          />

          <InputField
            type="date"
            label="Do"
            value={draft.endDate}
            onChange={(e) => updateDraft({ endDate: e.target.value })}
            icon={<DateRangeIcon />}
          />
        </div>

        <GenericStepSkills draft={draft} updateDraft={updateDraft} />

        <ButtonApp
          onClick={onSave}
          disabled={!draft[primaryFieldName] || !draft.startDate}
          text={editingIndex > -1 ? "Zaktualizuj wpis" : "Zatwierdź i dodaj"}
          color={editingIndex > -1 ? "success" : "secondary"}
          startIcon={<AddIcon />}
        />
      </div>
    </div>
  );
}

export default GenericEntryForm;
