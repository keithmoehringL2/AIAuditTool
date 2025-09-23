import ProgressIndicator from '../ProgressIndicator';

export default function ProgressIndicatorExample() {
  return (
    <div className="p-6 bg-background">
      <ProgressIndicator currentStep={2} />
    </div>
  );
}