export const mmssToSeconds = (timeStr) => {
  const [minutes, seconds] = timeStr.split(':').map(Number);
  return (minutes * 60) + seconds;
};