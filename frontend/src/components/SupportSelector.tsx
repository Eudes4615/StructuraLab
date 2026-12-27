import { useId } from "react";
import { SUPPORT_CONFIGURATIONS, type SupportConfiguration } from "./beamEditorTypes";

export interface SupportSelectorProps {
  value: SupportConfiguration;
  onChange: (value: SupportConfiguration) => void;
  disabled?: boolean;
  legend?: string;
  name?: string;
}

/** Sélecteur des seules configurations d’appui acceptées par le contrat SimulationRequest v1.0. */
export function SupportSelector({
  value,
  onChange,
  disabled = false,
  legend = "Configuration des appuis",
  name,
}: SupportSelectorProps) {
  const generatedName = useId();
  const groupName = name ?? `support-configuration-${generatedName}`;

  return (
    <fieldset disabled={disabled}>
      <legend>{legend}</legend>
      {SUPPORT_CONFIGURATIONS.map((option) => (
        <label key={option.value} style={{ display: "block", marginBlock: "0.75rem" }}>
          <input
            type="radio"
            name={groupName}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
          />{" "}
          <strong>{option.label}</strong>
          <span style={{ display: "block", marginInlineStart: "1.5rem" }}>
            {option.description} <span aria-label="Représentation des appuis">({option.arrangement})</span>
          </span>
        </label>
      ))}
      <p>
        Seules les configurations canoniques « simply_supported » et « cantilever » sont compatibles avec le schéma v1.0.
      </p>
    </fieldset>
  );
}
