#include <stdio.h>
#include <string.h>

#include "rental_system.h"

static void print_vehicle(Vehicle vehicle)
{
    const char *status;

    if (vehicle.is_rented == 0) {
        status = "Available";
    } else if (vehicle.is_rented == 1) {
        status = "Rented";
    } else {
        status = "Maintenance";
    }

    printf("%-5d %-20s %-12s %-12.2f %-13s %-12s\n",
           vehicle.id,
           vehicle.model,
           vehicle.category,
           vehicle.price_per_day,
           status,
           vehicle.plate_number);
}

/*
 * Displays all vehicles matching a selected category.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 *   category[]: Category text to search for using strcmp.
 * Return value:
 *   None.
 */
void filter_by_category(Vehicle fleet[], int fleet_count, char category[])
{
    int i;
    int found = 0;

    printf("\n--- Vehicles in Category: %s ---\n", category);
    printf("%-5s %-20s %-12s %-12s %-13s %-12s\n",
           "ID", "Model", "Category", "Price/Day", "Status", "Plate");

    for (i = 0; i < fleet_count; i++) {
        if (strcmp(fleet[i].category, category) == 0) {
            print_vehicle(fleet[i]);
            found = 1;
        }
    }

    if (!found) {
        printf("No vehicles found in this category.\n");
    }
}

/*
 * Sorts vehicles by price per day in ascending order using Bubble Sort.
 * Parameters:
 *   fleet[]: Array storing all vehicle records; order is changed directly.
 *   fleet_count: Current number of vehicles in the fleet.
 * Return value:
 *   None.
 */
void sort_by_price(Vehicle fleet[], int fleet_count)
{
    int i;
    int j;
    Vehicle temp;

    for (i = 0; i < fleet_count - 1; i++) {
        for (j = 0; j < fleet_count - i - 1; j++) {
            if (fleet[j].price_per_day > fleet[j + 1].price_per_day) {
                temp = fleet[j];
                fleet[j] = fleet[j + 1];
                fleet[j + 1] = temp;
            }
        }
    }

    printf("Fleet sorted by price per day in ascending order.\n");
}
