import Link from 'next/link';

export default function DisclaimerBanner() {
  return (
    <div className="w-full max-w-md mx-auto mt-6 p-4 rounded-xl bg-earth-100 border border-earth-200 text-xs text-grass-700/60 space-y-2">
      <p>
        <strong className="text-grass-700/80">Disclaimer:</strong> This tool is for informational
        and educational purposes only. Results should not be considered professional advice.
      </p>
      <ul className="list-disc list-inside space-y-1 ml-1">
        <li>Always check your local county and city ordinances regarding noise restrictions and lawn equipment usage times.</li>
        <li>HOA rules and covenants, government regulations, and local laws supersede any recommendation provided by this tool.</li>
        <li>Weather conditions can change rapidly. Use your best judgment.</li>
      </ul>
      <p className="pt-1">
        By using this site, you agree to our{' '}
        <Link href="/terms" className="underline hover:text-grass-700">Terms of Use</Link>
        {' '}and{' '}
        <Link href="/privacy" className="underline hover:text-grass-700">Privacy Policy</Link>.
      </p>
    </div>
  );
}
