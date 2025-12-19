import {create} from 'zustand'
import type {Weather1DResponse, Weather7DResponse, Weather15DResponse} from '../db/types'

interface WeatherState {
  currentCity: string
  currentAreaCode: string
  weather1d: Weather1DResponse | null
  weather7d: Weather7DResponse | null
  weather15d: Weather15DResponse | null
  loading: boolean
  setCurrentCity: (city: string, areaCode: string) => void
  setWeather1d: (weather: Weather1DResponse | null) => void
  setWeather7d: (weather: Weather7DResponse | null) => void
  setWeather15d: (weather: Weather15DResponse | null) => void
  setLoading: (loading: boolean) => void
  clearWeather: () => void
}

export const useWeatherStore = create<WeatherState>((set) => ({
  currentCity: '',
  currentAreaCode: '',
  weather1d: null,
  weather7d: null,
  weather15d: null,
  loading: false,

  setCurrentCity: (city, areaCode) => set({currentCity: city, currentAreaCode: areaCode}),
  setWeather1d: (weather) => set({weather1d: weather}),
  setWeather7d: (weather) => set({weather7d: weather}),
  setWeather15d: (weather) => set({weather15d: weather}),
  setLoading: (loading) => set({loading}),
  clearWeather: () => set({weather1d: null, weather7d: null, weather15d: null})
}))
