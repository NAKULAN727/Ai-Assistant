import styles from './InputBox.module.css';

export default function InputBox({ value, onChange, onKeyDown, placeholder, disabled }) {
  return (
    <div className={styles.wrapper}>
      <input
        type="text"
        className={styles.input}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoComplete="off"
        spellCheck={false}
      />
    </div>
  );
}
