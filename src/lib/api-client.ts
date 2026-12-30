
const API_BASE_URL = import.meta.env.VITE_APP_BASE_URL?.replace(
	/\/+$/,
	""
);

interface ApiErrorPayload {
	success?: boolean;
	message?: string;
	error?: string;
}


export class ApiError extends Error {
	public readonly status: number;
	public readonly payload?: unknown;

	constructor(
		message: string,
		status: number,
		payload?: unknown
	) {
		super(message);

		this.name = "ApiError";
		this.status = status;
		this.payload = payload;

		Object.setPrototypeOf(this, ApiError.prototype);
	}
}


function getErrorMessage(
	payload: unknown,
	status: number
): string {
	if (
		payload &&
		typeof payload === "object"
	) {
		const data = payload as ApiErrorPayload;

		if (data.message) return data.message;
		if (data.error) return data.error;
	}

	switch (status) {
		case 400:
			return "Permintaan tidak valid.";

		case 401:
			return "Email atau password salah.";

		case 403:
			return "Kamu tidak memiliki akses ke resource ini.";

		case 404:
			return "Endpoint atau data tidak ditemukan.";

		case 422:
			return "Data yang dikirim tidak valid.";

		case 429:
			return "Terlalu banyak percobaan. Silakan coba kembali nanti.";

		default:
			if (status >= 500) {
				return "Terjadi kesalahan pada server. Silakan coba kembali.";
			}

			return "Terjadi kesalahan. Silakan coba kembali.";
	}
}

export async function apiRequest<T>(
	endpoint: string,
	options: RequestInit = {}
): Promise<T> {
	if (!API_BASE_URL) {
		throw new ApiError(
			"API base URL belum dikonfigurasi.",
			0
		);
	}

	const headers = new Headers(options.headers);

	headers.set("Accept", "application/json");

	if (options.body && !headers.has("Content-Type")) {
		headers.set("Content-Type", "application/json");
	}

	let response: Response;

	try {
		response = await fetch(`${API_BASE_URL}${endpoint}`, {
			...options,
			headers,

			// Required when the backend uses HttpOnly session cookies.
			credentials: "include",
		});
	} catch {
		throw new ApiError(
			"Tidak dapat terhubung ke server. Periksa koneksi internet kamu.",
			0
		);
	}

	if (response.status === 401) {
		window.dispatchEvent(
			new Event("zaptrack:unauthorized")
		);
	}

	const responseText = await response.text();

	let payload: unknown = null;

	if (responseText) {
		try {
			payload = JSON.parse(responseText);
		} catch {
			payload = responseText;
		}
	}

	const apiFailed =
		payload !== null &&
		typeof payload === "object" &&
		"success" in payload &&
		(payload as { success: boolean }).success === false;

	if (!response.ok || apiFailed) {
		const message = getErrorMessage(
			payload,
			response.status
		);

		throw new ApiError(
			message,
			response.status,
			payload
		);
	}

	return payload as T;
}
