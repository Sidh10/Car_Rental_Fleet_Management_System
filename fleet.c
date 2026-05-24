#include <ctype.h>
#include <stdio.h>
#include <string.h>

#include "rental_system.h"

static void clear_input_buffer(void) {
  int ch;

  while ((ch = getchar()) != '\n' && ch != EOF) {
  }
}

static void trim_newline(char text[]) { text[strcspn(text, "\n")] = '\0'; }

static int is_valid_category(char category[]) {
  return strcmp(category, "SUV") == 0 || strcmp(category, "Sedan") == 0 ||
         strcmp(category, "Hatchback") == 0;
}

/*
  Adds a new vehicle to the fleet array.
  Parameters:
    fleet[]: Array storing all vehicle records.
    fleet_count: Pointer to the current number of vehicles; updated on success.
  Return value:
    None.
 */
void add_vehicle(Vehicle fleet[], int *fleet_count) {
  Vehicle new_vehicle;
  int duplicate_id;
  int i;

  if (fleet_count == NULL) {
    printf("System error: fleet count is unavailable.\n");
    return;
  }

  if (*fleet_count >= MAX_VEHICLES) {
    printf("Fleet is full. Cannot add more than %d vehicles.\n", MAX_VEHICLES);
    return;
  }

  printf("\n--- Add Vehicle ---\n");

  do {
    duplicate_id = 0;
    printf("Enter vehicle ID: ");
    if (scanf("%d", &new_vehicle.id) != 1 || new_vehicle.id <= 0) {
      printf("Invalid ID. Please enter a positive number.\n");
      clear_input_buffer();
      duplicate_id = 1;
      continue;
    }
    clear_input_buffer();

    for (i = 0; i < *fleet_count; i++) {
      if (fleet[i].id == new_vehicle.id) {
        printf("Vehicle ID already exists. Please use a unique ID.\n");
        duplicate_id = 1;
        break;
      }
    }
  } while (duplicate_id);

  do {
    printf("Enter model name: ");
    if (fgets(new_vehicle.model, MODEL_LENGTH, stdin) == NULL) {
      printf("Could not read model. Please try again.\n");
      continue;
    }
    trim_newline(new_vehicle.model);

    if (strlen(new_vehicle.model) == 0) {
      printf("Model cannot be empty.\n");
    }
  } while (strlen(new_vehicle.model) == 0);

  do {
    printf("Enter category (SUV/Sedan/Hatchback): ");
    if (fgets(new_vehicle.category, CATEGORY_LENGTH, stdin) == NULL) {
      printf("Could not read category. Please try again.\n");
      continue;
    }
    trim_newline(new_vehicle.category);

    if (!is_valid_category(new_vehicle.category)) {
      printf("Invalid category. Use exactly SUV, Sedan, or Hatchback.\n");
    }
  } while (!is_valid_category(new_vehicle.category));

  do {
    printf("Enter price per day: ");
    if (scanf("%f", &new_vehicle.price_per_day) != 1 ||
        new_vehicle.price_per_day <= 0.0f) {
      printf("Invalid price. Please enter a positive amount.\n");
      clear_input_buffer();
      new_vehicle.price_per_day = 0.0f;
      continue;
    }
    clear_input_buffer();
  } while (new_vehicle.price_per_day <= 0.0f);

  do {
    printf("Enter plate number (letters and numbers only): ");
    if (fgets(new_vehicle.plate_number, PLATE_LENGTH, stdin) == NULL) {
      printf("Could not read plate number. Please try again.\n");
      continue;
    }
    trim_newline(new_vehicle.plate_number);

    if (!validate_plate(new_vehicle.plate_number)) {
      printf("Invalid plate number. Use 1 to %d alphanumeric characters.\n",
             PLATE_LENGTH - 1);
    }
  } while (!validate_plate(new_vehicle.plate_number));

  new_vehicle.is_rented = 0;
  fleet[*fleet_count] = new_vehicle;
  (*fleet_count)++;

  printf("Vehicle added successfully.\n");
}

/*
 * Checks whether a plate number contains only letters and digits.
 * Parameters:
 *   plate[]: Plate number string to validate.
 * Return value:
 *   1 if valid, 0 if invalid.
 */
int validate_plate(char plate[]) {
  int i;
  int length;

  if (plate == NULL) {
    return 0;
  }

  length = (int)strlen(plate);
  if (length == 0 || length >= PLATE_LENGTH) {
    return 0;
  }

  for (i = 0; plate[i] != '\0'; i++) {
    if (!isalnum((unsigned char)plate[i])) {
      return 0;
    }
  }

  return 1;
}
