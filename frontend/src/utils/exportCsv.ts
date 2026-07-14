export const downloadCsv = (data: any[], filename: string) => {
  if (!data || data.length === 0) return;

  // Get all unique keys from all objects
  const allKeys = data.reduce((keys: string[], obj) => {
    Object.keys(obj).forEach(key => {
      if (!keys.includes(key) && typeof obj[key] !== 'object') {
        keys.push(key);
      }
    });
    return keys;
  }, []);

  // Convert to CSV string
  const csvContent = [
    allKeys.join(','), // Header row
    ...data.map(row => 
      allKeys.map(key => {
        let val = row[key];
        if (val === null || val === undefined) val = '';
        // Escape quotes and wrap in quotes if there's a comma
        const strVal = String(val).replace(/"/g, '""');
        return strVal.includes(',') ? `"${strVal}"` : strVal;
      }).join(',')
    )
  ].join('\n');

  // Create Blob and trigger download
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${filename}_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};
