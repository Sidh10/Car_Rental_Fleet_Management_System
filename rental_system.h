#ifndef RENTAL_SYSTEM_H
#define RENTAL_SYSTEM_H

#define MAX_VEHICLES 100
#define MODEL_LENGTH 50
#define CATEGORY_LENGTH 20
#define PLATE_LENGTH 15
#define USERNAME_LENGTH 30
#define PASSWORD_LENGTH 30
#define DATA_FILE "fleet.txt"
#define TRANSACTION_FILE "transactions.txt"
#define TAX_RATE 0.18f
#define LATE_FEE_PER_DAY 25.0f

#define STATUS_AVAILABLE 0
#define STATUS_RENTED 1
#define STATUS_MAINTENANCE 2

typedef struct Vehicle {
    int id;
    char model[MODEL_LENGTH];
    char category[CATEGORY_LENGTH];
    float price_per_day;
    int is_rented; /* 0 = Available, 1 = Rented, 2 = Maintenance */
    char plate_number[PLATE_LENGTH];
} Vehicle;

typedef struct User {
    char username[USERNAME_LENGTH];
    char password[PASSWORD_LENGTH];
} User;

/* fleet.c */
void add_vehicle(Vehicle fleet[], int *fleet_count);
int validate_plate(char plate[]);
void process_return(Vehicle fleet[], int fleet_count, int vehicle_id);
void change_vehicle_status(Vehicle fleet[], int fleet_count, int vehicle_id, int new_status);

/* booking.c */
int book_car(Vehicle fleet[], int fleet_count, int vehicle_id, int days);
float calculate_cost(float price_per_day, int days, float tax_rate);
void process_payment(Vehicle fleet[], int vehicle_id, float total_amount);

/* search.c */
void filter_by_category(Vehicle fleet[], int fleet_count, char category[]);
void sort_by_price(Vehicle fleet[], int fleet_count);

/* database.c */
void save_to_file(Vehicle fleet[], int fleet_count);
void load_from_file(Vehicle fleet[], int *fleet_count);
void append_transaction_log(int vehicle_id, float total_amount, char payment_reference[]);

#endif
