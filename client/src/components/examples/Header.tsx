import Header from '../Header';

export default function HeaderExample() {
  const handleExportPDF = () => {
    console.log('Export PDF triggered');
  };

  return (
    <Header 
      currentStep={2} 
      onExportPDF={handleExportPDF}
    />
  );
}