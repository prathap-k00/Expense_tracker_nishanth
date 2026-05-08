export function formatINR(value) {
  const amount = Number(value || 0)
  return `INR ${amount.toFixed(2)}`
}
