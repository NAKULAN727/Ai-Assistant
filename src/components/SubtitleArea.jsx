import styles from './SubtitleArea.module.css';

export default function SubtitleArea({ text, visible }) {
  return (
    <div className={`${styles.wrapper} ${visible ? styles.visible : ''}`}>
      <div className={styles.subtitle}>
        {text || '\u00A0'}
      </div>
    </div>
  );
}
