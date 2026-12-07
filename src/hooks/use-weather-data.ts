"use client"

import { useCallback, useRef, useState } from "react"
import type { PrecipitationUnit, TemperatureUnit, WeatherData, WindSpeedUnit } from "@/types/weather"
import { type Coordinates, fetchWeatherData } from "@/services/weather-api"

interface FetchWeatherParams {
  location: string
  windSpeedUnit: WindSpeedUnit
  temperatureUnit: TemperatureUnit
  precipitationUnit: PrecipitationUnit
  coordinates?: Coordinates
}

export function useWeatherData() {
  const [weatherData, setWeatherData] = useState<WeatherData | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<Error | null>(null)

  const latestRequestId = useRef(0)

  const resetWeatherData = useCallback(async ({ location, windSpeedUnit, temperatureUnit, precipitationUnit, coordinates }: FetchWeatherParams) => {
    const requestId = ++latestRequestId.current
    setIsLoading(true)
    setError(null)

    try {
      const data = await fetchWeatherData(location, windSpeedUnit, temperatureUnit, precipitationUnit, coordinates)
      if (requestId !== latestRequestId.current) return
      setWeatherData(data)
    } catch (err) {
      if (requestId !== latestRequestId.current) return
      setError(err instanceof Error ? err : new Error("An unknown error occurred"))
    } finally {
      if (requestId === latestRequestId.current) setIsLoading(false)
    }
  }, [])

  return {
    weatherData,
    isLoading,
    error,
    resetWeatherData
  }
}
