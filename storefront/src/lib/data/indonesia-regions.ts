export type IndonesiaProvince = {
  code: string
  name: string
}

export type IndonesiaCity = {
  code: string
  name: string
  provinceCode: string
}

export type IndonesiaKecamatan = {
  code: string
  name: string
  cityCode: string
}

/** All 34 Indonesian provinces */
export const INDONESIA_PROVINCES: IndonesiaProvince[] = [
  { code: "aceh", name: "Aceh" },
  { code: "sumatera-utara", name: "Sumatera Utara" },
  { code: "sumatera-barat", name: "Sumatera Barat" },
  { code: "riau", name: "Riau" },
  { code: "jambi", name: "Jambi" },
  { code: "sumatera-selatan", name: "Sumatera Selatan" },
  { code: "bengkulu", name: "Bengkulu" },
  { code: "lampung", name: "Lampung" },
  { code: "bangka-belitung", name: "Kepulauan Bangka Belitung" },
  { code: "kepulauan-riau", name: "Kepulauan Riau" },
  { code: "dki-jakarta", name: "DKI Jakarta" },
  { code: "jawa-barat", name: "Jawa Barat" },
  { code: "jawa-tengah", name: "Jawa Tengah" },
  { code: "di-yogyakarta", name: "DI Yogyakarta" },
  { code: "jawa-timur", name: "Jawa Timur" },
  { code: "banten", name: "Banten" },
  { code: "bali", name: "Bali" },
  { code: "nusa-tenggara-barat", name: "Nusa Tenggara Barat" },
  { code: "nusa-tenggara-timur", name: "Nusa Tenggara Timur" },
  { code: "kalimantan-barat", name: "Kalimantan Barat" },
  { code: "kalimantan-tengah", name: "Kalimantan Tengah" },
  { code: "kalimantan-selatan", name: "Kalimantan Selatan" },
  { code: "kalimantan-timur", name: "Kalimantan Timur" },
  { code: "kalimantan-utara", name: "Kalimantan Utara" },
  { code: "sulawesi-utara", name: "Sulawesi Utara" },
  { code: "sulawesi-tengah", name: "Sulawesi Tengah" },
  { code: "sulawesi-selatan", name: "Sulawesi Selatan" },
  { code: "sulawesi-tenggara", name: "Sulawesi Tenggara" },
  { code: "gorontalo", name: "Gorontalo" },
  { code: "sulawesi-barat", name: "Sulawesi Barat" },
  { code: "maluku", name: "Maluku" },
  { code: "maluku-utara", name: "Maluku Utara" },
  { code: "papua", name: "Papua" },
  { code: "papua-barat", name: "Papua Barat" },
]

/**
 * Cities/regencies with kecamatan data. Expand incrementally as needed.
 * Provinces without detailed data fall back to free-text city/province inputs.
 */
export const INDONESIA_CITIES: IndonesiaCity[] = [
  // DKI Jakarta
  { code: "jakarta-pusat", name: "Jakarta Pusat", provinceCode: "dki-jakarta" },
  { code: "jakarta-utara", name: "Jakarta Utara", provinceCode: "dki-jakarta" },
  { code: "jakarta-barat", name: "Jakarta Barat", provinceCode: "dki-jakarta" },
  { code: "jakarta-selatan", name: "Jakarta Selatan", provinceCode: "dki-jakarta" },
  { code: "jakarta-timur", name: "Jakarta Timur", provinceCode: "dki-jakarta" },
  // Jawa Barat
  { code: "bogor", name: "Kota Bogor", provinceCode: "jawa-barat" },
  { code: "depok", name: "Kota Depok", provinceCode: "jawa-barat" },
  { code: "bekasi", name: "Kota Bekasi", provinceCode: "jawa-barat" },
  { code: "bandung", name: "Kota Bandung", provinceCode: "jawa-barat" },
  { code: "kab-bogor", name: "Kabupaten Bogor", provinceCode: "jawa-barat" },
  { code: "kab-bekasi", name: "Kabupaten Bekasi", provinceCode: "jawa-barat" },
  { code: "kab-bandung", name: "Kabupaten Bandung", provinceCode: "jawa-barat" },
  { code: "tangerang", name: "Kota Tangerang", provinceCode: "jawa-barat" },
  { code: "cirebon", name: "Kota Cirebon", provinceCode: "jawa-barat" },
  // Banten
  { code: "tangerang-selatan", name: "Kota Tangerang Selatan", provinceCode: "banten" },
  { code: "serang", name: "Kota Serang", provinceCode: "banten" },
  { code: "cilegon", name: "Kota Cilegon", provinceCode: "banten" },
  { code: "kab-tangerang", name: "Kabupaten Tangerang", provinceCode: "banten" },
  { code: "kab-serang", name: "Kabupaten Serang", provinceCode: "banten" },
  { code: "lebak", name: "Kabupaten Lebak", provinceCode: "banten" },
  { code: "pandeglang", name: "Kabupaten Pandeglang", provinceCode: "banten" },
]

export const INDONESIA_KECAMATAN: IndonesiaKecamatan[] = [
  // Jakarta Pusat
  { code: "gambir", name: "Gambir", cityCode: "jakarta-pusat" },
  { code: "tanah-abang", name: "Tanah Abang", cityCode: "jakarta-pusat" },
  { code: "menteng", name: "Menteng", cityCode: "jakarta-pusat" },
  { code: "senen", name: "Senen", cityCode: "jakarta-pusat" },
  { code: "cempaka-putih", name: "Cempaka Putih", cityCode: "jakarta-pusat" },
  { code: "johar-baru", name: "Johar Baru", cityCode: "jakarta-pusat" },
  { code: "kemayoran", name: "Kemayoran", cityCode: "jakarta-pusat" },
  // Jakarta Utara
  { code: "penjaringan", name: "Penjaringan", cityCode: "jakarta-utara" },
  { code: "pademangan", name: "Pademangan", cityCode: "jakarta-utara" },
  { code: "tanjung-priok", name: "Tanjung Priok", cityCode: "jakarta-utara" },
  { code: "koja", name: "Koja", cityCode: "jakarta-utara" },
  { code: "kelapa-gading", name: "Kelapa Gading", cityCode: "jakarta-utara" },
  { code: "cilincing", name: "Cilincing", cityCode: "jakarta-utara" },
  // Jakarta Barat
  { code: "kebon-jeruk", name: "Kebon Jeruk", cityCode: "jakarta-barat" },
  { code: "kembangan", name: "Kembangan", cityCode: "jakarta-barat" },
  { code: "palmerah", name: "Palmerah", cityCode: "jakarta-barat" },
  { code: "grogol-petamburan", name: "Grogol Petamburan", cityCode: "jakarta-barat" },
  { code: "taman-sari", name: "Taman Sari", cityCode: "jakarta-barat" },
  { code: "tambora", name: "Tambora", cityCode: "jakarta-barat" },
  { code: "cengkareng", name: "Cengkareng", cityCode: "jakarta-barat" },
  { code: "kalideres", name: "Kalideres", cityCode: "jakarta-barat" },
  // Jakarta Selatan
  { code: "tebet", name: "Tebet", cityCode: "jakarta-selatan" },
  { code: "setiabudi", name: "Setiabudi", cityCode: "jakarta-selatan" },
  { code: "mampang-prapatan", name: "Mampang Prapatan", cityCode: "jakarta-selatan" },
  { code: "pasar-minggu", name: "Pasar Minggu", cityCode: "jakarta-selatan" },
  { code: "kebayoran-lama", name: "Kebayoran Lama", cityCode: "jakarta-selatan" },
  { code: "kebayoran-baru", name: "Kebayoran Baru", cityCode: "jakarta-selatan" },
  { code: "cilandak", name: "Cilandak", cityCode: "jakarta-selatan" },
  { code: "jagakarsa", name: "Jagakarsa", cityCode: "jakarta-selatan" },
  { code: "pesanggrahan", name: "Pesanggrahan", cityCode: "jakarta-selatan" },
  // Jakarta Timur
  { code: "matraman", name: "Matraman", cityCode: "jakarta-timur" },
  { code: "pulogadung", name: "Pulogadung", cityCode: "jakarta-timur" },
  { code: "jatinegara", name: "Jatinegara", cityCode: "jakarta-timur" },
  { code: "cakung", name: "Cakung", cityCode: "jakarta-timur" },
  { code: "duren-sawit", name: "Duren Sawit", cityCode: "jakarta-timur" },
  { code: "kramat-jati", name: "Kramat Jati", cityCode: "jakarta-timur" },
  { code: "makasar", name: "Makasar", cityCode: "jakarta-timur" },
  { code: "pasar-rebo", name: "Pasar Rebo", cityCode: "jakarta-timur" },
  // Kota Bogor
  { code: "bogor-selatan", name: "Bogor Selatan", cityCode: "bogor" },
  { code: "bogor-timur", name: "Bogor Timur", cityCode: "bogor" },
  { code: "bogor-utara", name: "Bogor Utara", cityCode: "bogor" },
  { code: "bogor-tengah", name: "Bogor Tengah", cityCode: "bogor" },
  { code: "bogor-barat", name: "Bogor Barat", cityCode: "bogor" },
  // Kota Depok
  { code: "beji", name: "Beji", cityCode: "depok" },
  { code: "pancoran-mas", name: "Pancoran Mas", cityCode: "depok" },
  { code: "cimanggis", name: "Cimanggis", cityCode: "depok" },
  { code: "sawangan", name: "Sawangan", cityCode: "depok" },
  { code: "limo", name: "Limo", cityCode: "depok" },
  // Kota Bekasi
  { code: "bekasi-selatan", name: "Bekasi Selatan", cityCode: "bekasi" },
  { code: "bekasi-timur", name: "Bekasi Timur", cityCode: "bekasi" },
  { code: "bekasi-barat", name: "Bekasi Barat", cityCode: "bekasi" },
  { code: "bekasi-utara", name: "Bekasi Utara", cityCode: "bekasi" },
  { code: "rawalumbu", name: "Rawalumbu", cityCode: "bekasi" },
  // Kota Bandung
  { code: "bandung-wetan", name: "Bandung Wetan", cityCode: "bandung" },
  { code: "bandung-kidul", name: "Bandung Kidul", cityCode: "bandung" },
  { code: "bandung-kulon", name: "Bandung Kulon", cityCode: "bandung" },
  { code: "bandung-timur", name: "Bandung Timur", cityCode: "bandung" },
  { code: "cicendo", name: "Cicendo", cityCode: "bandung" },
  // Kota Tangerang Selatan
  { code: "serpong", name: "Serpong", cityCode: "tangerang-selatan" },
  { code: "serpong-utara", name: "Serpong Utara", cityCode: "tangerang-selatan" },
  { code: "ciputat", name: "Ciputat", cityCode: "tangerang-selatan" },
  { code: "ciputat-timur", name: "Ciputat Timur", cityCode: "tangerang-selatan" },
  { code: "pondok-aren", name: "Pondok Aren", cityCode: "tangerang-selatan" },
  { code: "pamulang", name: "Pamulang", cityCode: "tangerang-selatan" },
  // Kota Tangerang
  { code: "tangerang-kota", name: "Tangerang", cityCode: "tangerang" },
  { code: "batuceper", name: "Batuceper", cityCode: "tangerang" },
  { code: "benda", name: "Benda", cityCode: "tangerang" },
  { code: "ciledug", name: "Ciledug", cityCode: "tangerang" },
  { code: "karawaci", name: "Karawaci", cityCode: "tangerang" },
]

export function getCitiesByProvince(provinceCode: string): IndonesiaCity[] {
  return INDONESIA_CITIES.filter((city) => city.provinceCode === provinceCode)
}

export function getKecamatanByCity(cityCode: string): IndonesiaKecamatan[] {
  return INDONESIA_KECAMATAN.filter(
    (kecamatan) => kecamatan.cityCode === cityCode
  )
}

export function getProvinceByName(name: string): IndonesiaProvince | undefined {
  return INDONESIA_PROVINCES.find(
    (province) => province.name.toLowerCase() === name.toLowerCase()
  )
}

export function getCityByName(
  name: string,
  provinceCode?: string
): IndonesiaCity | undefined {
  return INDONESIA_CITIES.find(
    (city) =>
      city.name.toLowerCase() === name.toLowerCase() &&
      (!provinceCode || city.provinceCode === provinceCode)
  )
}

export function hasDetailedRegionData(provinceCode: string): boolean {
  return INDONESIA_CITIES.some((city) => city.provinceCode === provinceCode)
}
