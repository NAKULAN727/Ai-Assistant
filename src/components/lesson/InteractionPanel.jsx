import { useState } from 'react';
import styles from './InteractionPanel.module.css';

function MultipleChoice({ prompt, options, onSubmit, disabled }) {
  return (
    <div className={styles.interactionContainer}>
      <h3 className={styles.prompt}>{prompt}</h3>
      <div className={styles.optionsList}>
        {options?.map(opt => (
          <button 
            key={opt.id} 
            className={styles.optionBtn}
            onClick={() => onSubmit(opt.id)}
            disabled={disabled}
            aria-label={`Select option ${opt.text}`}
          >
            {opt.text}
          </button>
        ))}
      </div>
    </div>
  );
}

function TextInput({ prompt, onSubmit, disabled }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (value.trim()) onSubmit(value.trim());
  };

  return (
    <form className={styles.interactionContainer} onSubmit={handleSubmit}>
      <h3 className={styles.prompt}><label htmlFor="text-input">{prompt}</label></h3>
      <div className={styles.inputGroup}>
        <input 
          id="text-input"
          type="text" 
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={disabled}
          className={styles.textInput}
        />
        <button type="submit" disabled={disabled || !value.trim()} className={styles.submitBtn}>
          Submit
        </button>
      </div>
    </form>
  );
}

function NumberInput({ prompt, onSubmit, disabled }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const num = Number(value);
    if (!isNaN(num)) onSubmit(num);
  };

  return (
    <form className={styles.interactionContainer} onSubmit={handleSubmit}>
      <h3 className={styles.prompt}><label htmlFor="num-input">{prompt}</label></h3>
      <div className={styles.inputGroup}>
        <input 
          id="num-input"
          type="number" 
          value={value}
          onChange={e => setValue(e.target.value)}
          disabled={disabled}
          className={styles.textInput}
        />
        <button type="submit" disabled={disabled || value === ''} className={styles.submitBtn}>
          Submit
        </button>
      </div>
    </form>
  );
}

function DragDropPlaceholder({ prompt }) {
  return (
    <div className={styles.interactionContainer}>
      <h3 className={styles.prompt}>{prompt}</h3>
      <div className={styles.dragDropScaffolding}>
        <p>Drag-and-drop coming soon</p>
      </div>
    </div>
  );
}

function TapTarget({ prompt, onSubmit, disabled }) {
  return (
    <div className={styles.interactionContainer}>
      <h3 className={styles.prompt}>{prompt}</h3>
      <button 
        className={styles.tapBtn} 
        onClick={() => onSubmit('tap_group_0')} 
        disabled={disabled}
        aria-label="Tap area"
      >
        Tap Here
      </button>
    </div>
  );
}

export default function InteractionPanel({ interaction, onSubmit, disabled, validationState }) {
  if (!interaction || interaction.type === 'none') return null;

  const renderInteraction = () => {
    switch (interaction.type) {
      case 'multiple_choice':
        return <MultipleChoice {...interaction} onSubmit={onSubmit} disabled={disabled} />;
      case 'text_input':
        return <TextInput {...interaction} onSubmit={onSubmit} disabled={disabled} />;
      case 'number_input':
        return <NumberInput {...interaction} onSubmit={onSubmit} disabled={disabled} />;
      case 'drag_drop':
        return <DragDropPlaceholder {...interaction} disabled={disabled} />;
      case 'tap':
        return <TapTarget {...interaction} onSubmit={onSubmit} disabled={disabled} />;
      default:
        return <div>Unknown interaction type: {interaction.type}</div>;
    }
  };

  return (
    <div className={styles.panel}>
      {renderInteraction()}
      {validationState === 'error' && (
        <div className={styles.errorMessage} role="alert">
          Hmm, let's try that again.
        </div>
      )}
      {validationState === 'success' && (
        <div className={styles.successMessage} role="status">
          Great job!
        </div>
      )}
    </div>
  );
}
