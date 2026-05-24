#include <stdio.h>
#include <string.h>

#include "rental_system.h"

static void clear_input_buffer(void)
{
    int ch;

    while ((ch = getchar()) != '\n' && ch != EOF) {
    }
}

static void trim_newline(char text[])
{
    text[strcspn(text, "\n")] = '\0';
}

static const char *status_label(int status)
{
    if (status == STATUS_AVAILABLE) {
        return "Available";
    }
    if (status == STATUS_RENTED) {
        return "Rented";
    }
    return "Maintenance";
}

static int read_int(char prompt[], int *value)
{
    printf("%s", prompt);
    if (scanf("%d", value) != 1) {
        printf("Invalid input. Please enter a number.\n");
        clear_input_buffer();
        return 0;
    }
    clear_input_buffer();
    return 1;
}

static void read_text(char prompt[], char value[], int max_length)
{
    printf("%s", prompt);
    if (fgets(value, max_length, stdin) == NULL) {
        value[0] = '\0';
        return;
    }
    trim_newline(value);
}

static int authenticate(User users[], int user_count, char username[], char password[])
{
    int i;

    for (i = 0; i < user_count; i++) {
        if (strcmp(users[i].username, username) == 0 &&
            strcmp(users[i].password, password) == 0) {
            return 1;
        }
    }

    return 0;
}

static int find_vehicle_index(Vehicle fleet[], int fleet_count, int vehicle_id)
{
    int i;

    for (i = 0; i < fleet_count; i++) {
        if (fleet[i].id == vehicle_id) {
            return i;
        }
    }

    return -1;
}

static void print_vehicle_row(Vehicle vehicle, int show_status)
{
    if (show_status) {
        printf("%-5d %-20s %-12s %-12.2f %-13s %-12s\n",
               vehicle.id,
               vehicle.model,
               vehicle.category,
               vehicle.price_per_day,
               status_label(vehicle.is_rented),
               vehicle.plate_number);
    } else {
        printf("%-5d %-20s %-12s %-12.2f %-12s\n",
               vehicle.id,
               vehicle.model,
               vehicle.category,
               vehicle.price_per_day,
               vehicle.plate_number);
    }
}

/*
 * Member 5 - Integration and Application Flow:
 * Displays every vehicle for the Admin Dashboard.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 * Return value:
 *   None.
 */
static void display_fleet(Vehicle fleet[], int fleet_count)
{
    int i;

    printf("\n--- Admin Fleet Registry ---\n");

    if (fleet_count == 0) {
        printf("No vehicles available in the system.\n");
        return;
    }

    printf("%-5s %-20s %-12s %-12s %-13s %-12s\n",
           "ID", "Model", "Category", "Price/Day", "Status", "Plate");

    for (i = 0; i < fleet_count; i++) {
        print_vehicle_row(fleet[i], 1);
    }
}

/*
 * Member 5 - Integration and Application Flow:
 * Displays only vehicles that customers are allowed to rent.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 * Return value:
 *   None.
 */
static void display_available_vehicles(Vehicle fleet[], int fleet_count)
{
    int i;
    int found = 0;

    printf("\n--- Available Vehicles ---\n");
    printf("%-5s %-20s %-12s %-12s %-12s\n",
           "ID", "Model", "Category", "Price/Day", "Plate");

    for (i = 0; i < fleet_count; i++) {
        if (fleet[i].is_rented == STATUS_AVAILABLE) {
            print_vehicle_row(fleet[i], 0);
            found = 1;
        }
    }

    if (!found) {
        printf("No vehicles are currently available for customers.\n");
    }
}

/*
 * Member 5 - Integration and Application Flow:
 * Displays available customer vehicles from one category only.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 *   category[]: Category requested by the customer.
 * Return value:
 *   None.
 */
static void display_available_by_category(Vehicle fleet[], int fleet_count, char category[])
{
    int i;
    int found = 0;

    printf("\n--- Available %s Vehicles ---\n", category);
    printf("%-5s %-20s %-12s %-12s %-12s\n",
           "ID", "Model", "Category", "Price/Day", "Plate");

    for (i = 0; i < fleet_count; i++) {
        if (fleet[i].is_rented == STATUS_AVAILABLE &&
            strcmp(fleet[i].category, category) == 0) {
            print_vehicle_row(fleet[i], 0);
            found = 1;
        }
    }

    if (!found) {
        printf("No available vehicles found in this category.\n");
    }
}

/*
 * Member 5 - Integration and Application Flow:
 * Runs the Customer Portal menu and routes booking/payment actions.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 * Return value:
 *   None.
 */
static void run_customer_portal(Vehicle fleet[], int fleet_count)
{
    int choice = 0;
    int vehicle_id;
    int days;
    int index;
    float total_amount;
    char category[CATEGORY_LENGTH];

    while (choice != 4) {
        printf("\n========================================\n");
        printf(" Customer Portal\n");
        printf("========================================\n");
        printf("1. View Available Vehicles\n");
        printf("2. Filter Available Vehicles by Category\n");
        printf("3. Rent Vehicle and Checkout\n");
        printf("4. Logout\n");
        printf("----------------------------------------\n");

        if (!read_int("Enter your choice: ", &choice)) {
            continue;
        }

        switch (choice) {
            case 1:
                display_available_vehicles(fleet, fleet_count);
                break;

            case 2:
                read_text("Enter category (SUV/Sedan/Hatchback): ", category, CATEGORY_LENGTH);
                display_available_by_category(fleet, fleet_count, category);
                break;

            case 3:
                display_available_vehicles(fleet, fleet_count);
                if (!read_int("Enter vehicle ID to rent: ", &vehicle_id)) {
                    break;
                }
                if (!read_int("Enter rental duration in days: ", &days)) {
                    break;
                }

                if (book_car(fleet, fleet_count, vehicle_id, days)) {
                    index = find_vehicle_index(fleet, fleet_count, vehicle_id);
                    if (index == -1) {
                        printf("Checkout failed: vehicle disappeared from active fleet.\n");
                        break;
                    }
                    total_amount = calculate_cost(fleet[index].price_per_day, days, TAX_RATE);
                    process_payment(fleet, vehicle_id, total_amount);
                }
                break;

            case 4:
                printf("Customer logged out.\n");
                break;

            default:
                printf("Invalid choice. Please select a number from 1 to 4.\n");
        }
    }
}

/*
 * Member 5 - Integration and Application Flow:
 * Runs the Admin Dashboard menu and routes privileged operations.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Pointer to the current number of vehicles.
 * Return value:
 *   None.
 */
static void run_admin_dashboard(Vehicle fleet[], int *fleet_count)
{
    int choice = 0;
    int vehicle_id;
    int new_status;
    char category[CATEGORY_LENGTH];

    while (choice != 7) {
        printf("\n========================================\n");
        printf(" Admin Dashboard\n");
        printf("========================================\n");
        printf("1. Display Complete Fleet\n");
        printf("2. Add Vehicle\n");
        printf("3. Vehicle Status Override\n");
        printf("4. Process Vehicle Return\n");
        printf("5. Filter Fleet by Category\n");
        printf("6. Sort Fleet by Price\n");
        printf("7. Save and Logout\n");
        printf("----------------------------------------\n");

        if (!read_int("Enter your choice: ", &choice)) {
            continue;
        }

        switch (choice) {
            case 1:
                display_fleet(fleet, *fleet_count);
                break;

            case 2:
                add_vehicle(fleet, fleet_count);
                break;

            case 3:
                if (!read_int("Enter vehicle ID: ", &vehicle_id)) {
                    break;
                }
                if (!read_int("Enter new status (0 = Available, 2 = Maintenance): ", &new_status)) {
                    break;
                }
                change_vehicle_status(fleet, *fleet_count, vehicle_id, new_status);
                break;

            case 4:
                if (!read_int("Enter rented vehicle ID to return: ", &vehicle_id)) {
                    break;
                }
                process_return(fleet, *fleet_count, vehicle_id);
                break;

            case 5:
                read_text("Enter category (SUV/Sedan/Hatchback): ", category, CATEGORY_LENGTH);
                filter_by_category(fleet, *fleet_count, category);
                break;

            case 6:
                sort_by_price(fleet, *fleet_count);
                display_fleet(fleet, *fleet_count);
                break;

            case 7:
                save_to_file(fleet, *fleet_count);
                printf("Admin logged out.\n");
                break;

            default:
                printf("Invalid choice. Please select a number from 1 to 7.\n");
        }
    }
}

/*
 * Member 5 - Authentication and Routing Router:
 * Starts the command-line app, loads storage, authenticates users, and saves on exit.
 * Parameters:
 *   None.
 * Return value:
 *   0 when the program exits successfully.
 */
int main(void)
{
    Vehicle fleet[MAX_VEHICLES] = {0};
    int fleet_count = 0;
    int gateway_choice = 0;
    char username[USERNAME_LENGTH];
    char password[PASSWORD_LENGTH];
    User admin_users[] = {{"admin", "admin123"}};
    User customer_users[] = {{"customer", "customer123"}, {"user", "user123"}};

    load_from_file(fleet, &fleet_count);

    while (gateway_choice != 3) {
        printf("\n========================================\n");
        printf(" Car Rental & Fleet Management System\n");
        printf("========================================\n");
        printf("1. Customer Login\n");
        printf("2. Admin Login\n");
        printf("3. Exit\n");
        printf("----------------------------------------\n");

        if (!read_int("Enter your choice: ", &gateway_choice)) {
            continue;
        }

        switch (gateway_choice) {
            case 1:
                read_text("Customer username: ", username, USERNAME_LENGTH);
                read_text("Customer password: ", password, PASSWORD_LENGTH);

                if (authenticate(customer_users, 2, username, password)) {
                    printf("Customer login successful.\n");
                    run_customer_portal(fleet, fleet_count);
                } else {
                    printf("Invalid customer credentials.\n");
                }
                break;

            case 2:
                read_text("Admin username: ", username, USERNAME_LENGTH);
                read_text("Admin password: ", password, PASSWORD_LENGTH);

                if (authenticate(admin_users, 1, username, password)) {
                    printf("Admin login successful.\n");
                    run_admin_dashboard(fleet, &fleet_count);
                } else {
                    printf("Invalid admin credentials.\n");
                }
                break;

            case 3:
                save_to_file(fleet, fleet_count);
                printf("System closed. Goodbye.\n");
                break;

            default:
                printf("Invalid choice. Please select a number from 1 to 3.\n");
        }
    }

    return 0;
}
