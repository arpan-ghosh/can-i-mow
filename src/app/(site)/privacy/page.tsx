import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Privacy Policy - Can I Mow?',
};

export default function PrivacyPage() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12">
      <h1 className="text-3xl font-bold text-grass-800 mb-6">Privacy Policy</h1>
      <div className="prose prose-sm text-grass-700/80 space-y-4">
        <p><strong>Last updated:</strong> {new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</p>

        <h2 className="text-xl font-semibold text-grass-800 mt-8">What We Collect</h2>
        <p>
          When you use Can I Mow?, we process the following information to provide our service:
        </p>
        <ul className="list-disc list-inside space-y-1">
          <li>Your location (address, zip code, or coordinates from browser geolocation) to fetch local weather data</li>
          <li>Your selected yard size to estimate mowing time</li>
        </ul>
        <p>
          This information is used only to generate your mowing recommendation and is not stored on our servers.
        </p>

        <h2 className="text-xl font-semibold text-grass-800 mt-8">Cookies</h2>
        <p>
          We use minimal cookies to remember your preferences (such as yard size and cookie consent).
          We do not use tracking cookies unless you provide consent.
        </p>

        <h2 className="text-xl font-semibold text-grass-800 mt-8">Third-Party Services</h2>
        <p>
          We use the following third-party services to provide weather data:
        </p>
        <ul className="list-disc list-inside space-y-1">
          <li>National Weather Service (weather.gov) for weather forecasts</li>
          <li>OpenStreetMap Nominatim for address geocoding</li>
        </ul>
        <p>
          These services have their own privacy policies. Your location data is sent to these
          services to retrieve weather information.
        </p>

        <h2 className="text-xl font-semibold text-grass-800 mt-8">Your Rights</h2>
        <p>
          Since we do not store personal data, there is no data to request, modify, or delete.
          If you have questions, contact us at the email below.
        </p>

        <h2 className="text-xl font-semibold text-grass-800 mt-8">Contact</h2>
        <p>
          For privacy questions, email: <strong>privacy@canimow.com</strong>
        </p>
      </div>
      <div className="mt-8">
        <Link href="/" className="text-grass-500 hover:text-grass-600 text-sm font-medium">
          &larr; Back to home
        </Link>
      </div>
    </div>
  );
}
