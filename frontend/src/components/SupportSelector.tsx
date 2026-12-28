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
    <fieldset disabled={disabled} className="flex flex-col gap-3">
      <legend className="font-headline text-[14px] font-semibold text-light-on-surface dark:text-dark-on-surface mb-1">
        {legend}
      </legend>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {SUPPORT_CONFIGURATIONS.map((option) => {
          const checked = value === option.value;
          return (
            <label
              key={option.value}
              className={`flex items-start gap-3 p-3.5 rounded-lg border transition-colors cursor-pointer ${
                checked
                  ? "border-light-primary dark:border-dark-primary bg-light-surface-container dark:bg-dark-surface-container"
                  : "border-light-outline-variant dark:border-dark-outline-variant bg-light-surface-container-lowest dark:bg-dark-surface-container-lowest hover:border-light-outline dark:hover:border-dark-outline"
              } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
            >
              <input
                type="radio"
                name={groupName}
                value={option.value}
                checked={checked}
                onChange={() => onChange(option.value)}
                className="mt-1 accent-light-primary dark:accent-dark-primary shrink-0 cursor-pointer"
              />
              <span className="flex flex-col gap-0.5 min-w-0">
                <strong className="font-title text-[13.5px] font-semibold text-light-on-surface dark:text-dark-on-surface">
                  {option.label}
                </strong>
                <span className="text-[12.5px] leading-snug text-light-on-surface-variant dark:text-dark-on-surface-variant">
                  {option.description}{" "}
                  <span
                    aria-label="Représentation des appuis"
                    className="font-mono text-[11.5px] text-light-primary dark:text-dark-primary"
                  >
                    ({option.arrangement})
                  </span>
                </span>
              </span>
            </label>
          );
        })}
      </div>
      <p className="text-[12px] text-light-on-surface-variant dark:text-dark-on-surface-variant">
        Seules les configurations canoniques « simply_supported » et « cantilever » sont compatibles avec le schéma v1.0.
      </p>
    </fieldset>
  );
}
