import React, { useState } from "react";

const App = () => {
	const [form, setForm] = useState({ email: "", meters: [] });
	const [meterInput, setMeterInput] = useState("");
	const [submissionStatus, setSubmissionStatus] = useState(null);
	const [errors, setErrors] = useState({});

	const handleChange = e => {
		const { name, value } = e.target;

		if (name === "meters") {
			setMeterInput(value); // update raw string

			// split into array for state
			const arr = value
				.split(",")
				.map(m => m.trim())
				.filter(Boolean);
			setForm(s => ({ ...s, meters: arr }));
		} else {
			setForm(s => ({ ...s, [name]: value }));
		}
	};

	const handleSubmit = async e => {
		e.preventDefault();
		const newErrors = {};

		if (!form.email) newErrors.email = "Email is required.";
		if (!form.meters.length)
			newErrors.meters = "At least one meter is required.";

		setErrors(newErrors);

		if (Object.keys(newErrors).length === 0) {
			const submitForm = {
				organizationId: form.email,
				sensorIds: form.meters,
			};

			try {
				const response = await fetch(
					"https://emc-api.ddns.net/open/mapBotToAccount",
					{
						method: "POST",
						headers: {
							"Content-Type": "application/json",
						},
						body: JSON.stringify(submitForm),
					}
				);

				if (!response.ok) {
					throw new Error(`HTTP error! status: ${response.status}`);
				}

				const data = await response.json();
				console.log("✅ API response:", data);
				setSubmissionStatus(data);

				// reset form
				setForm({ email: "", meters: [] });
				setMeterInput("");
				setErrors({});
			} catch (err) {
				console.error("❌ Error submitting form:", err);
				setSubmissionStatus(err);
			}
		}
	};

	return (
		<div className="App" style={{ maxWidth: "400px", margin: "2rem auto" }}>
			<div className="box">
				<form onSubmit={handleSubmit} noValidate>
					{/* Email */}
					<div style={{ marginBottom: "1rem" }}>
						<label htmlFor="email">Email</label>
						<input
							id="email"
							name="email"
							value={form.email}
							onChange={handleChange}
							type="text"
							placeholder="you@example.com"
							style={{ width: "100%", padding: "8px", marginTop: "4px" }}
						/>
						{errors.email && (
							<p style={{ color: "red", fontSize: "0.9rem" }}>{errors.email}</p>
						)}
					</div>

					<div style={{ marginBottom: "1rem" }}>
						<label htmlFor="meters">Meters</label>
						<input
							id="meters"
							name="meters"
							value={meterInput}
							onChange={handleChange}
							type="text"
							placeholder="Enter meters separated by commas"
							style={{ width: "100%", padding: "8px", marginTop: "4px" }}
						/>
						{errors.meters && (
							<p style={{ color: "red", fontSize: "0.9rem" }}>
								{errors.meters}
							</p>
						)}
					</div>

					<div>
						<button
							style={{
								width: "100%",
								padding: "10px",
								background: "#007bff",
								color: "white",
								border: "none",
								borderRadius: "4px",
							}}
							type="submit"
						>
							Submit
						</button>
					</div>
				</form>

				{form.meters.length > 0 && (
					<div
						style={{
							marginTop: "1rem",
							padding: "10px",
							border: "1px solid #ddd",
						}}
					>
						<h4>No of meters: {form.meters.length}</h4>
					</div>
				)}
				{submissionStatus && (
					<div
						style={{
							marginTop: "1rem",
							padding: "10px",
							border: "1px solid #ddd",
							backgroundColor:
								submissionStatus instanceof Error ? "#f8d7da" : "#d4edda",
							color: submissionStatus instanceof Error ? "#721c24" : "#155724",
						}}
					>
						{submissionStatus instanceof Error ? (
							<p>{submissionStatus.message}</p>
						) : (
							<pre>{JSON.stringify(submissionStatus, null, 2)}</pre>
						)}
					</div>
				)}
			</div>
		</div>
	);
};

export default App;
