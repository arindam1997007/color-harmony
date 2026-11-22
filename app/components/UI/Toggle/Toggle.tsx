import styles from "./Toggle.module.css";

type ToggleProps = {
  isChecked: boolean;
  onToggle: (value: boolean) => void;
  toggleLabel: string;
};

export const Toggle = ({ isChecked, onToggle, toggleLabel }: ToggleProps) => {
  return (
    <div className={styles.root}>
      <span className={styles.label}>{toggleLabel}</span>
      <div>
        <input
          className={styles.input}
          id="cb2-7"
          type="checkbox"
          checked={isChecked}
          onChange={(e) => onToggle(e.target.checked)}
        />
        <label className={styles.switch} htmlFor="cb2-7" />
      </div>
    </div>
  );
};
