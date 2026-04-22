import type {
  WeatherData, RainForecastData, SoilTemperatureData,
  GrassThresholds, GrowthRate, LawnCareRecommendation,
} from './types';

interface LawnCareInput {
  weather: WeatherData;
  rainForecast: RainForecastData;
  soilTemp: SoilTemperatureData;
  thresholds: GrassThresholds;
}

export function determineGrowthRate(input: LawnCareInput): GrowthRate {
  const { weather, soilTemp, thresholds } = input;
  const airTemp = weather.temperature;

  const airInRange = airTemp >= thresholds.airTempMin && airTemp <= thresholds.airTempMax;
  const airClose = airTemp >= thresholds.airTempMin - 10 && airTemp <= thresholds.airTempMax + 10;

  if (soilTemp.available && soilTemp.temperatureF != null) {
    const soilInRange = soilTemp.temperatureF >= thresholds.soilTempMin && soilTemp.temperatureF <= thresholds.soilTempMax;

    if (airInRange && soilInRange) return 'peak';
    if (airInRange) return 'active';
    if (airClose && soilInRange) return 'active';
    if (airClose) return 'slow';
    return 'dormant';
  }

  // Soil temp unavailable -- use air temp only
  if (airInRange) return 'active';
  if (airClose) return 'slow';
  return 'dormant';
}

export function generateRecommendations(input: LawnCareInput): LawnCareRecommendation[] {
  const { weather, rainForecast, soilTemp, thresholds } = input;
  const recs: LawnCareRecommendation[] = [];

  // Growth rate
  const growth = determineGrowthRate(input);
  const growthMessages: Record<GrowthRate, { status: LawnCareRecommendation['status']; msg: string }> = {
    peak: { status: 'good', msg: 'Your lawn is in peak growing conditions. Mow regularly to keep it healthy.' },
    active: { status: 'good', msg: 'Grass is actively growing. A good time for routine maintenance.' },
    slow: { status: 'caution', msg: 'Growth is slow due to temperatures outside the ideal range.' },
    dormant: { status: 'bad', msg: 'Grass is likely dormant. Avoid mowing short to prevent stress.' },
  };
  recs.push({
    category: 'growth',
    status: growthMessages[growth].status,
    title: `Growth Rate: ${growth.charAt(0).toUpperCase() + growth.slice(1)}`,
    message: growthMessages[growth].msg,
  });

  // Watering
  const rainSoon = rainForecast.nextRainAt != null &&
    new Date(rainForecast.nextRainAt).getTime() - Date.now() < 24 * 60 * 60 * 1000;
  const highRainProb = rainForecast.probabilityNext2Hours > 50;

  if (rainSoon || highRainProb) {
    recs.push({
      category: 'watering',
      status: 'good',
      title: 'Watering: Not Needed',
      message: 'Rain is expected soon. Save water and let nature handle it.',
    });
  } else if (weather.temperature > 85 && weather.humidity < 40) {
    recs.push({
      category: 'watering',
      status: 'caution',
      title: 'Watering: Recommended',
      message: 'Hot and dry conditions. Water early morning (before 10am) to reduce evaporation.',
    });
  } else if (weather.temperature > 75 && weather.humidity < 50) {
    recs.push({
      category: 'watering',
      status: 'caution',
      title: 'Watering: Consider It',
      message: 'Warm and relatively dry. Consider watering if your lawn shows signs of stress.',
    });
  } else {
    recs.push({
      category: 'watering',
      status: 'good',
      title: 'Watering: Conditions OK',
      message: 'Current moisture levels seem adequate. Monitor your lawn for signs of dryness.',
    });
  }

  // Fertilizing
  if (soilTemp.available && soilTemp.temperatureF != null) {
    const inRange = soilTemp.temperatureF >= thresholds.fertilizeSoilMin &&
      soilTemp.temperatureF <= thresholds.fertilizeSoilMax;
    if (inRange) {
      recs.push({
        category: 'fertilizing',
        status: 'good',
        title: 'Fertilizing: Good Time',
        message: `Soil temperature (${Math.round(soilTemp.temperatureF)}\u00B0F) is in the ideal range for fertilizer uptake.`,
      });
    } else if (soilTemp.temperatureF < thresholds.fertilizeSoilMin) {
      recs.push({
        category: 'fertilizing',
        status: 'bad',
        title: 'Fertilizing: Too Cold',
        message: `Soil is ${Math.round(soilTemp.temperatureF)}\u00B0F. Wait until it reaches ${thresholds.fertilizeSoilMin}\u00B0F for effective absorption.`,
      });
    } else {
      recs.push({
        category: 'fertilizing',
        status: 'caution',
        title: 'Fertilizing: Use Caution',
        message: `Soil is ${Math.round(soilTemp.temperatureF)}\u00B0F. High soil temps can stress grass. Fertilize lightly or wait for cooler conditions.`,
      });
    }
  } else {
    // Fallback to air temp heuristic
    const airInGrowth = weather.temperature >= thresholds.airTempMin && weather.temperature <= thresholds.airTempMax;
    recs.push({
      category: 'fertilizing',
      status: airInGrowth ? 'caution' : 'bad',
      title: airInGrowth ? 'Fertilizing: Likely OK' : 'Fertilizing: Not Ideal',
      message: airInGrowth
        ? 'Soil temperature data unavailable. Air temp suggests active growth, so fertilizing may be effective.'
        : 'Soil temperature data unavailable. Air temp suggests grass may not be actively growing.',
    });
  }

  // Seeding
  if (soilTemp.available && soilTemp.temperatureF != null) {
    const inRange = soilTemp.temperatureF >= thresholds.seedSoilMin &&
      soilTemp.temperatureF <= thresholds.seedSoilMax;
    if (inRange) {
      recs.push({
        category: 'seeding',
        status: 'good',
        title: 'Seeding: Good Conditions',
        message: `Soil temperature (${Math.round(soilTemp.temperatureF)}\u00B0F) is ideal for seed germination.`,
      });
    } else if (soilTemp.temperatureF < thresholds.seedSoilMin) {
      recs.push({
        category: 'seeding',
        status: 'bad',
        title: 'Seeding: Too Cold',
        message: `Soil is ${Math.round(soilTemp.temperatureF)}\u00B0F. Seeds need at least ${thresholds.seedSoilMin}\u00B0F to germinate.`,
      });
    } else {
      recs.push({
        category: 'seeding',
        status: 'caution',
        title: 'Seeding: Not Optimal',
        message: `Soil is ${Math.round(soilTemp.temperatureF)}\u00B0F, above the ideal range. Seeds may struggle in hot soil.`,
      });
    }
  } else {
    recs.push({
      category: 'seeding',
      status: 'caution',
      title: 'Seeding: Unknown Soil Temp',
      message: 'Soil temperature data unavailable. Check your soil with a probe thermometer for best results.',
    });
  }

  return recs;
}
