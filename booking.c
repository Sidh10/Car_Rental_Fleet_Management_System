#include <stdio.h>
#include <string.h>

#include "rental_system.h"

static void trim_newline(char text[])
{
    text[strcspn(text, "\n")] = '\0';
}

/*
 * Member 2 - Customer Actions:
 * Calculates the final rental cost including tax.
 * Parameters:
 *   price_per_day: Base rental price for one day.
 *   days: Number of rental days.
 *   tax_rate: Tax rate as a decimal value, for example 0.18 for 18%.
 * Return value:
 *   Total rental cost including tax.
 */
float calculate_cost(float price_per_day, int days, float tax_rate)
{
    float subtotal = price_per_day * days;
    return subtotal + (subtotal * tax_rate);
}

/*
 * Member 2 - Customer Actions:
 * Validates a booking request and prints the bill before payment.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   fleet_count: Current number of vehicles in the fleet.
 *   vehicle_id: ID of the vehicle requested by the customer.
 *   days: Number of days for the rental.
 * Return value:
 *   1 if the vehicle can move to checkout, 0 if the booking is blocked.
 */
int book_car(Vehicle fleet[], int fleet_count, int vehicle_id, int days)
{
    int i;
    float total_cost;

    if (days <= 0) {
        printf("Rental days must be greater than zero.\n");
        return 0;
    }

    for (i = 0; i < fleet_count; i++) {
        if (fleet[i].id == vehicle_id) {
            if (fleet[i].is_rented == STATUS_RENTED) {
                printf("This vehicle is already rented.\n");
                return 0;
            }

            if (fleet[i].is_rented == STATUS_MAINTENANCE) {
                printf("This vehicle is under maintenance.\n");
                return 0;
            }

            total_cost = calculate_cost(fleet[i].price_per_day, days, TAX_RATE);

            printf("\n--- Booking Bill ---\n");
            printf("Vehicle ID     : %d\n", fleet[i].id);
            printf("Model          : %s\n", fleet[i].model);
            printf("Category       : %s\n", fleet[i].category);
            printf("Plate Number   : %s\n", fleet[i].plate_number);
            printf("Days           : %d\n", days);
            printf("Price per Day  : %.2f\n", fleet[i].price_per_day);
            printf("Tax Rate       : %.0f%%\n", TAX_RATE * 100.0f);
            printf("Total Cost     : %.2f\n", total_cost);
            printf("Status         : Awaiting Payment\n");
            printf("-----------------------\n");

            return 1;
        }
    }

    printf("Vehicle with ID %d was not found.\n", vehicle_id);
    return 0;
}

/*
 * Member 2 - Customer Actions:
 * Simulates a payment gateway, marks a vehicle as rented, and logs the sale.
 * Parameters:
 *   fleet[]: Array storing all vehicle records.
 *   vehicle_id: ID of the vehicle being paid for.
 *   total_amount: Final bill amount calculated before checkout.
 * Return value:
 *   None.
 */
void process_payment(Vehicle fleet[], int vehicle_id, float total_amount)
{
    int i;
    char payment_reference[60];

    printf("\n--- Mock Payment Gateway ---\n");
    printf("Enter cardholder name or UPI ID: ");
    if (fgets(payment_reference, sizeof(payment_reference), stdin) == NULL) {
        printf("Payment failed: could not read payment reference.\n");
        return;
    }
    trim_newline(payment_reference);

    if (strlen(payment_reference) == 0) {
        printf("Payment failed: payment reference cannot be empty.\n");
        return;
    }

    printf("Connecting to payment gateway...\n");
    printf("Authorizing %.2f...\n", total_amount);
    printf("Payment approved.\n");

    for (i = 0; i < MAX_VEHICLES; i++) {
        if (fleet[i].id == vehicle_id) {
            if (fleet[i].is_rented != STATUS_AVAILABLE) {
                printf("Checkout stopped: vehicle is no longer available.\n");
                return;
            }

            fleet[i].is_rented = STATUS_RENTED;
            append_transaction_log(vehicle_id, total_amount, payment_reference);
            printf("Vehicle %d is now marked as Rented.\n", vehicle_id);
            return;
        }
    }

    printf("Checkout failed: vehicle with ID %d was not found.\n", vehicle_id);
}
