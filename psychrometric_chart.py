import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Patch
import psychrolib

# Set unit system to SI (metric)
psychrolib.SetUnitSystem(psychrolib.SI)

def calculate_psychrometric_properties(dry_bulb_temp, rel_humidity, pressure=101325):
    """Calculate all psychrometric properties for given conditions"""

    # Convert relative humidity to fraction
    rel_humidity_frac = rel_humidity / 100

    # Calculate humidity ratio
    humidity_ratio = psychrolib.GetHumRatioFromRelHum(dry_bulb_temp, rel_humidity_frac, pressure)

    # Calculate wet bulb temperature
    wet_bulb_temp = psychrolib.GetTWetBulbFromRelHum(dry_bulb_temp, rel_humidity_frac, pressure)

    # Calculate dew point temperature
    dew_point_temp = psychrolib.GetTDewPointFromRelHum(dry_bulb_temp, rel_humidity_frac)

    # Calculate specific enthalpy
    specific_enthalpy = psychrolib.GetMoistAirEnthalpy(dry_bulb_temp, humidity_ratio)

    # Calculate specific volume
    specific_volume = psychrolib.GetMoistAirVolume(dry_bulb_temp, humidity_ratio, pressure)

    return {
        'dry_bulb': dry_bulb_temp,
        'wet_bulb': wet_bulb_temp,
        'dew_point': dew_point_temp,
        'humidity_ratio': humidity_ratio,
        'rel_humidity': rel_humidity,
        'enthalpy': specific_enthalpy / 1000,  # Convert to kJ/kg
        'specific_volume': specific_volume
    }

def create_psychrometric_chart(conditions, pressure=101325):
    """Create ASHRAE psychrometric chart with plotted conditions"""

    # Create temperature and humidity ranges
    temp_range = np.linspace(-10, 50, 100)
    rh_lines = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]

    # Create figure with larger size for better visibility
    fig, ax = plt.subplots(figsize=(16, 10))

    # Plot relative humidity lines
    for rh in rh_lines:
        humidity_ratios = []
        temps_valid = []
        for t in temp_range:
            try:
                hr = psychrolib.GetHumRatioFromRelHum(t, rh/100, pressure)
                if hr > 0 and hr < 0.03:  # Limit humidity ratio for display
                    humidity_ratios.append(hr * 1000)  # Convert to g/kg
                    temps_valid.append(t)
            except:
                continue
        if len(temps_valid) > 0:
            ax.plot(temps_valid, humidity_ratios, 'b-', alpha=0.3, linewidth=0.5)
            if rh in [20, 40, 60, 80, 100]:
                ax.text(temps_valid[-1], humidity_ratios[-1], f'{rh}%',
                       fontsize=8, color='blue', alpha=0.5)

    # Plot wet bulb temperature lines
    wb_temps = np.arange(-10, 35, 5)
    for wb_temp in wb_temps:
        temps = []
        humidity_ratios = []
        for t in np.linspace(wb_temp, 50, 50):
            try:
                hr = psychrolib.GetHumRatioFromTWetBulb(t, wb_temp, pressure)
                if hr > 0 and hr < 0.03:
                    temps.append(t)
                    humidity_ratios.append(hr * 1000)
            except:
                continue
        if len(temps) > 0:
            ax.plot(temps, humidity_ratios, 'g-', alpha=0.2, linewidth=0.5)

    # Plot enthalpy lines
    enthalpy_values = np.arange(0, 120, 10)
    for h in enthalpy_values:
        temps = []
        humidity_ratios = []
        for t in temp_range:
            # Approximate humidity ratio from enthalpy
            # h = 1.006*t + hr*(2501 + 1.86*t)
            hr = (h*1000 - 1.006*t) / (2501 + 1.86*t)
            if hr > 0 and hr < 0.03:
                temps.append(t)
                humidity_ratios.append(hr * 1000)
        if len(temps) > 0:
            ax.plot(temps, humidity_ratios, 'r-', alpha=0.2, linewidth=0.5)

    # Plot specific volume lines
    volume_values = np.arange(0.75, 0.95, 0.025)
    for v in volume_values:
        temps = []
        humidity_ratios = []
        for t in temp_range:
            for hr in np.linspace(0, 0.025, 20):
                try:
                    vol = psychrolib.GetMoistAirVolume(t, hr, pressure)
                    if abs(vol - v) < 0.005:
                        temps.append(t)
                        humidity_ratios.append(hr * 1000)
                        break
                except:
                    continue
        if len(temps) > 0:
            ax.plot(temps, humidity_ratios, 'm-', alpha=0.2, linewidth=0.5)

    # Calculate properties for all conditions
    calculated_conditions = []
    for condition in conditions:
        props = calculate_psychrometric_properties(
            condition['dry_bulb'],
            condition['rel_humidity'],
            pressure
        )
        props['name'] = condition['name']
        calculated_conditions.append(props)

    # Define unique markers and colors for each point
    markers = ['o', 's', '^', 'D', 'v', 'p', '*', 'h', '+', 'x']
    colors = ['red', 'blue', 'green', 'orange', 'purple', 'brown', 'pink', 'gray', 'olive', 'cyan']

    # Plot each condition point
    for i, props in enumerate(calculated_conditions):
        marker = markers[i % len(markers)]
        color = colors[i % len(colors)]

        # Plot the main point
        ax.plot(props['dry_bulb'], props['humidity_ratio'] * 1000,
               marker=marker, color=color, markersize=12,
               label=props['name'], markeredgecolor='black', markeredgewidth=1)

        # Add text annotation with all values
        annotation_text = (f"{props['name']}\n"
                          f"DBT: {props['dry_bulb']:.1f}°C\n"
                          f"WBT: {props['wet_bulb']:.1f}°C\n"
                          f"DPT: {props['dew_point']:.1f}°C\n"
                          f"W: {props['humidity_ratio']*1000:.2f} g/kg\n"
                          f"RH: {props['rel_humidity']:.0f}%\n"
                          f"h: {props['enthalpy']:.1f} kJ/kg\n"
                          f"v: {props['specific_volume']:.3f} m³/kg")

        # Position annotations to avoid overlap
        offset_x = 2 + (i % 3) * 3
        offset_y = 0.5 + (i // 3) * 1

        ax.annotate(annotation_text,
                   xy=(props['dry_bulb'], props['humidity_ratio'] * 1000),
                   xytext=(offset_x, offset_y),
                   textcoords='offset points',
                   fontsize=7,
                   bbox=dict(boxstyle='round,pad=0.3', facecolor=color, alpha=0.3),
                   arrowprops=dict(arrowstyle='->', connectionstyle='arc3,rad=0.3',
                                 color=color, alpha=0.6))

    # Set labels and title
    ax.set_xlabel('Dry Bulb Temperature (°C)', fontsize=12)
    ax.set_ylabel('Humidity Ratio (g water vapour / kg dry air)', fontsize=12)
    ax.set_title('ASHRAE Psychrometric Chart with Multiple Properties', fontsize=14, fontweight='bold')

    # Set grid
    ax.grid(True, alpha=0.3, linestyle='--')

    # Set axis limits
    ax.set_xlim(-10, 50)
    ax.set_ylim(0, 25)

    # Add legend for the plotted points
    ax.legend(loc='upper left', bbox_to_anchor=(1.02, 1), fontsize=9)

    # Add secondary legend for chart lines
    legend_elements = [
        Patch(facecolor='blue', alpha=0.3, label='Relative Humidity Lines'),
        Patch(facecolor='green', alpha=0.3, label='Wet Bulb Temperature Lines'),
        Patch(facecolor='red', alpha=0.3, label='Enthalpy Lines'),
        Patch(facecolor='magenta', alpha=0.3, label='Specific Volume Lines')
    ]
    ax2_legend = ax.legend(handles=legend_elements, loc='lower right', fontsize=8)
    ax.add_artist(ax2_legend)

    # Adjust layout to prevent label cutoff
    plt.tight_layout()

    return fig, calculated_conditions

def print_detailed_results(calculated_conditions):
    """Print detailed results in a formatted table"""

    print("\n" + "="*120)
    print("PSYCHROMETRIC PROPERTIES - DETAILED RESULTS")
    print("="*120)

    # Header
    print(f"{'Condition':<20} {'DBT':<8} {'WBT':<8} {'DPT':<8} {'W':<12} {'RH':<8} {'h':<10} {'v':<10}")
    print(f"{'Name':<20} {'(°C)':<8} {'(°C)':<8} {'(°C)':<8} {'(g/kg)':<12} {'(%)':<8} {'(kJ/kg)':<10} {'(m³/kg)':<10}")
    print("-"*120)

    # Data rows
    for props in calculated_conditions:
        print(f"{props['name']:<20} "
              f"{props['dry_bulb']:<8.2f} "
              f"{props['wet_bulb']:<8.2f} "
              f"{props['dew_point']:<8.2f} "
              f"{props['humidity_ratio']*1000:<12.4f} "
              f"{props['rel_humidity']:<8.1f} "
              f"{props['enthalpy']:<10.2f} "
              f"{props['specific_volume']:<10.4f}")

    print("="*120)

    # Legend
    print("\nLEGEND:")
    print("  DBT = Dry Bulb Temperature")
    print("  WBT = Wet Bulb Temperature")
    print("  DPT = Dew Point Temperature")
    print("  W   = Humidity Ratio (Absolute Humidity)")
    print("  RH  = Relative Humidity")
    print("  h   = Specific Enthalpy")
    print("  v   = Specific Volume")
    print("="*120)

# Example usage
if __name__ == "__main__":
    # Define conditions to plot
    # You can modify these or add more conditions as needed
    conditions = [
        {'name': 'Condition 1', 'dry_bulb': 25, 'rel_humidity': 50},
        {'name': 'Condition 2', 'dry_bulb': 30, 'rel_humidity': 70},
        {'name': 'Condition 3', 'dry_bulb': 20, 'rel_humidity': 40},
        {'name': 'Condition 4', 'dry_bulb': 35, 'rel_humidity': 60},
        {'name': 'Condition 5', 'dry_bulb': 15, 'rel_humidity': 80},
    ]

    # Create the psychrometric chart
    fig, calculated_conditions = create_psychrometric_chart(conditions)

    # Print detailed results
    print_detailed_results(calculated_conditions)

    # Show the chart
    plt.show()

    # Optionally save the chart
    fig.savefig('psychrometric_chart.png', dpi=300, bbox_inches='tight')
    print("\nChart saved as 'psychrometric_chart.png'")