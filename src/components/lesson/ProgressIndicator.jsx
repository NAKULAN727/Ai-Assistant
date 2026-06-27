import styles from './ProgressIndicator.module.css';

export default function ProgressIndicator({ currentStep, totalSteps }) {
  return (
    <div 
      className={styles.progressContainer}
      role="progressbar"
      aria-valuenow={currentStep + 1}
      aria-valuemin={1}
      aria-valuemax={totalSteps}
      aria-label={`Step ${currentStep + 1} of ${totalSteps}`}
    >
      <div className={styles.dots}>
        {Array.from({ length: totalSteps }).map((_, index) => (
          <div 
            key={index} 
            className={`${styles.dot} ${index === currentStep ? styles.active : ''} ${index < currentStep ? styles.completed : ''}`}
          ></div>
        ))}
      </div>
      <div className={styles.text}>
        Step {currentStep + 1} of {totalSteps}
      </div>
    </div>
  );
}
