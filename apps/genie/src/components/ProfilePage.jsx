import { useEffect, useState } from "react";

const allergenOptions = [
    "peanut",
    "dairy",
    "gluten",
    "soy",
    "tree nuts",
    "shellfish",
    "eggs"
];

function ProfilePage({ profile, onSave, onBack, saving }) {
    const [form, setForm] = useState({
        name: "",
        diet: "veg",
        allergens: [],
        city: "",
        address: "",
        default_budget: 500
    });

    useEffect(() => {
        if (profile) {
            setForm({
                name: profile.name || "",
                diet: profile.diet || "veg",
                allergens: Array.isArray(profile.allergens)
                    ? profile.allergens
                    : [],
                city: profile.city || "",
                address: profile.address || "",
                default_budget: profile.default_budget || 500
            });
        }
    }, [profile]);

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm(previous => ({
            ...previous,
            [name]: name === "default_budget" ? Number(value) : value
        }));
    };

    const handleAllergenChange = (allergen) => {
        setForm(previous => ({
            ...previous,
            allergens: previous.allergens.includes(allergen)
                ? previous.allergens.filter(item => item !== allergen)
                : [...previous.allergens, allergen]
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        await onSave(form);
    };

    return (
        <section className="profile-page">
            <div className="profile-heading">
                <div>
                    <p className="profile-eyebrow">ACCOUNT SETTINGS</p>
                    <h2>My Profile</h2>
                    <p>Manage your personal details and food preferences.</p>
                </div>

                <button
                    type="button"
                    className="profile-back-button"
                    onClick={onBack}
                >
                    Back to Chat
                </button>
            </div>

            <form className="profile-form" onSubmit={handleSubmit}>
                <div className="profile-card">
                    <h3>Personal Information</h3>

                    <div className="profile-field">
                        <label htmlFor="profile-name">Full Name</label>
                        <input
                            id="profile-name"
                            name="name"
                            value={form.name}
                            onChange={handleChange}
                            placeholder="Enter your name"
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-city">City</label>
                        <input
                            id="profile-city"
                            name="city"
                            value={form.city}
                            onChange={handleChange}
                            placeholder="Enter your city"
                            required
                        />
                    </div>

                    <div className="profile-field">
                        <label htmlFor="profile-address">Delivery Address</label>
                        <textarea
                            id="profile-address"
                            name="address"
                            value={form.address}
                            onChange={handleChange}
                            placeholder="Enter your delivery address"
                            rows={3}
                        />
                        <span className="profile-hint">
                            Required before previewing an order.
                        </span>
                    </div>
                </div>

                <div className="profile-card">
                    <h3>Food Preferences</h3>

                    <div className="profile-field">
                        <label htmlFor="profile-diet">Diet Preference</label>
                        <select
                            id="profile-diet"
                            name="diet"
                            value={form.diet}
                            onChange={handleChange}
                        >
                            <option value="veg">Vegetarian</option>
                            <option value="jain">Jain</option>
                            <option value="eggetarian">Eggetarian</option>
                            <option value="nonveg">Non-Vegetarian</option>
                        </select>
                    </div>

                    <div className="profile-field">
                        <label>Allergens to Avoid</label>
                        <div className="allergen-grid">
                            {allergenOptions.map(allergen => (
                                <label className="allergen-option" key={allergen}>
                                    <input
                                        type="checkbox"
                                        checked={form.allergens.includes(allergen)}
                                        onChange={() => handleAllergenChange(allergen)}
                                    />
                                    <span>{allergen}</span>
                                </label>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="profile-card">
                    <h3>Ordering Preferences</h3>

                    <div className="profile-field">
                        <label htmlFor="profile-budget">Default Budget (₹)</label>
                        <input
                            id="profile-budget"
                            type="number"
                            name="default_budget"
                            min="1"
                            value={form.default_budget}
                            onChange={handleChange}
                            required
                        />
                    </div>
                </div>

                <div className="profile-actions">
                    <button
                        type="button"
                        className="profile-cancel-button"
                        onClick={onBack}
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        className="profile-save-button"
                        disabled={saving}
                    >
                        {saving ? "Saving..." : "Save Profile"}
                    </button>
                </div>
            </form>
        </section>
    );
}

export default ProfilePage;
