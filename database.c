#include <stdio.h>
#include <string.h>

#include "rental_system.h"

/*
 * Member 4 - File Stream I/O:
 * Saves the active fleet array to a comma-separated text file.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 * Return value:
 *   None.
 */
void save_to_file(Vehicle fleet[], int fleet_count)
{
    FILE *file;
    int i;

    file = fopen(DATA_FILE, "w");
    if (file == NULL) {
        printf("Error: Could not open %s for writing.\n", DATA_FILE);
        return;
    }

    for (i = 0; i < fleet_count; i++) {
        fprintf(file, "%d,%s,%s,%.2f,%d,%s\n",
                fleet[i].id,
                fleet[i].model,
                fleet[i].category,
                fleet[i].price_per_day,
                fleet[i].is_rented,
                fleet[i].plate_number);
    }

    fclose(file);
    printf("Fleet data saved to %s.\n", DATA_FILE);
}

/*
 * Member 4 - File Stream I/O:
 * Loads vehicle records from a comma-separated text file into the fleet array.
 * Parameters:
 *   fleet[]: Array that will receive loaded vehicle records.
 *   fleet_count: Pointer to the active vehicle count; reset and updated here.
 * Return value:
 *   None.
 */
void load_from_file(Vehicle fleet[], int *fleet_count)
{
    FILE *file;
    char line[200];
    Vehicle vehicle;
    char *token;

    if (fleet_count == NULL) {
        printf("System error: fleet count is unavailable.\n");
        return;
    }

    *fleet_count = 0;
    file = fopen(DATA_FILE, "r");
    if (file == NULL) {
        printf("No existing %s found. Starting with an empty fleet.\n", DATA_FILE);
        return;
    }

    while (fgets(line, sizeof(line), file) != NULL && *fleet_count < MAX_VEHICLES) {
        line[strcspn(line, "\n")] = '\0';

        token = strtok(line, ",");
        if (token == NULL) {
            continue;
        }
        sscanf(token, "%d", &vehicle.id);

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        strncpy(vehicle.model, token, MODEL_LENGTH - 1);
        vehicle.model[MODEL_LENGTH - 1] = '\0';

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        strncpy(vehicle.category, token, CATEGORY_LENGTH - 1);
        vehicle.category[CATEGORY_LENGTH - 1] = '\0';

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        sscanf(token, "%f", &vehicle.price_per_day);

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        sscanf(token, "%d", &vehicle.is_rented);
        if (vehicle.is_rented < STATUS_AVAILABLE || vehicle.is_rented > STATUS_MAINTENANCE) {
            vehicle.is_rented = STATUS_AVAILABLE;
        }

        token = strtok(NULL, ",");
        if (token == NULL) {
            continue;
        }
        strncpy(vehicle.plate_number, token, PLATE_LENGTH - 1);
        vehicle.plate_number[PLATE_LENGTH - 1] = '\0';

        fleet[*fleet_count] = vehicle;
        (*fleet_count)++;
    }

    fclose(file);
    printf("Loaded %d vehicle(s) from %s.\n", *fleet_count, DATA_FILE);
}

/*
 * Member 4 - File Stream I/O:
 * Appends a successful checkout transaction to a text log.
 * Parameters:
 *   vehicle_id: ID of the vehicle sold/rented.
 *   total_amount: Final paid amount.
 *   payment_reference[]: Cardholder name or UPI value used in mock checkout.
 * Return value:
 *   None.
 */
void append_transaction_log(int vehicle_id, float total_amount, char payment_reference[])
{
    FILE *file;

    file = fopen(TRANSACTION_FILE, "a");
    if (file == NULL) {
        printf("Warning: Could not open %s for appending.\n", TRANSACTION_FILE);
        return;
    }

    fprintf(file, "SALE,%d,%.2f,%s\n", vehicle_id, total_amount, payment_reference);
    fclose(file);

    printf("Transaction appended to %s.\n", TRANSACTION_FILE);
}
