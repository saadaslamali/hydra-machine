//Hydra Machine 
//Arduino Nano BLE Rev 2 + Adafruit MPR121
//Modified MPR121test.ino from Adafruit MPR121 Library
//Modified StringExample.ino from ArduinoJson Library
//Included dtostrf function from avr-libc
//Modified Debounce.ino from built-in examples
//Modified ssd1306_128x64_i2c.ino from Adafruit SSD1306 library
//Modified Accelerometer Application from https://docs.arduino.cc/tutorials/nano-33-ble-rev2/imu-accelerometer/
//Included USBHID Keyboard.ino example from https://github.com/arduino/ArduinoCore-mbed/blob/main/libraries/USBHID/examples/Keyboard/Keyboard.ino
//Uses Pattern 3 (streaming) and 4 (bi-directional) from Nick Puckett's documentation of the p5.ble.js library: https://github.com/DigitalFuturesOCADU/df-pong/blob/main/ble/BLE-BASICS.md


/*
This is a library for the MPR121 12-channel Capacitive touch sensor

Designed specifically to work with the MPR121 Breakout in the Adafruit shop
  ----> https://www.adafruit.com/products/

These sensors use I2C communicate, at least 2 pins are required
to interface

Adafruit invests time and resources providing this open source code,
please support Adafruit and open-source hardware by purchasing
products from Adafruit!

Written by Limor Fried/Ladyada for Adafruit Industries.
BSD license, all text above must be included in any redistribution
*/

// ArduinoJson - https://arduinojson.org
// Copyright © 2014-2025, Benoit BLANCHON
// MIT License
// https://arduinojson.org/v7/example/string/

/*
  dtostrf - Emulation for dtostrf function from avr-libc
  Copyright (c) 2013 Arduino.  All rights reserved.
  Written by Cristian Maglie <c.maglie@bug.st>

  This library is free software; you can redistribute it and/or
  modify it under the terms of the GNU Lesser General Public
  License as published by the Free Software Foundation; either
  version 2.1 of the License, or (at your option) any later version.

  This library is distributed in the hope that it will be useful,
  but WITHOUT ANY WARRANTY; without even the implied warranty of
  MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the GNU
  Lesser General Public License for more details.

  You should have received a copy of the GNU Lesser General Public
  License along with this library; if not, write to the Free Software
  Foundation, Inc., 51 Franklin St, Fifth Floor, Boston, MA  02110-1301  USA
*/

/*
  Debounce

  Each time the input pin goes from LOW to HIGH (e.g. because of a push-button
  press), the output pin is toggled from LOW to HIGH or HIGH to LOW. There's a
  minimum delay between toggles to debounce the circuit (i.e. to ignore noise).

  The circuit:
  - LED attached from pin 13 to ground through 220 ohm resistor
  - pushbutton attached from pin 2 to +5V
  - 10 kilohm resistor attached from pin 2 to ground

  - Note: On most Arduino boards, there is already an LED on the board connected
    to pin 13, so you don't need any extra components for this example.

  created 21 Nov 2006
  by David A. Mellis
  modified 30 Aug 2011
  by Limor Fried
  modified 28 Dec 2012
  by Mike Walters
  modified 30 Aug 2016
  by Arturo Guadalupi

  This example code is in the public domain.

  https://docs.arduino.cc/built-in-examples/digital/Debounce/
*/

/**************************************************************************
 This is an example for our Monochrome OLEDs based on SSD1306 drivers

 Pick one up today in the adafruit shop!
 ------> http://www.adafruit.com/category/63_98

 This example is for a 128x64 pixel display using I2C to communicate
 3 pins are required to interface (two I2C and one reset).

 Adafruit invests time and resources providing this open
 source code, please support Adafruit and open-source
 hardware by purchasing products from Adafruit!

 Written by Limor Fried/Ladyada for Adafruit Industries,
 with contributions from the open source community.
 BSD license, check license.txt for more information
 All text above, and the splash screen below must be
 included in any redistribution.
 **************************************************************************/
/*
  Arduino BMI270_BMM150 - Accelerometer Application

  This example reads the acceleration values as relative direction and degrees,
  from the BMI270 sensor and prints them to the Serial Monitor.

  The circuit:
  - Arduino Nano 33 BLE Sense Rev2

  Created by Pedro Lima

  This example code is in the public domain.
*/

#include <Wire.h>
#include <ArduinoJson.h>
#include "Adafruit_MPR121.h"
//#include "PluggableUSBHID.h"
//#include "USBKeyboard.h"
#include <SPI.h>
#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Servo.h>
#include "Arduino_BMI270_BMM150.h"
#include <ArduinoBLE.h>

#ifndef _BV
#define _BV(bit) (1 << (bit))
#endif




#define SCREEN_WIDTH 128 // OLED display width, in pixels
#define SCREEN_HEIGHT 64 // OLED display height, in pixels

// Declaration for an SSD1306 display connected to I2C (SDA, SCL pins)
// The pins for I2C are defined by the Wire-library. 
// On an arduino UNO:       A4(SDA), A5(SCL)
// On an arduino MEGA 2560: 20(SDA), 21(SCL)
// On an arduino LEONARDO:   2(SDA),  3(SCL), ...
#define OLED_RESET     -1 // Reset pin # (or -1 if sharing Arduino reset pin)
#define SCREEN_ADDRESS 0x3C ///< See datasheet for Address; 0x3D for 128x64, 0x3C for 128x32
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

#define NUMFLAKES     10 // Number of snowflakes in the animation example

#define LOGO_HEIGHT   64
#define LOGO_WIDTH    128

Servo servo;



//USBKeyboard Keyboard;

Adafruit_MPR121 cap = Adafruit_MPR121();


uint16_t lasttouched = 0;
uint16_t currtouched = 0;

int8_t modifierPin = -1;
uint8_t tapSequence[2]; 
uint8_t sequenceLength = 0;

const char pinToLetter[12] = {'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'};
char value[8];
char potvalint[8];
char str1[3];
String str2;
String sendstr;


int buttonState;              // the current reading from the input pin
int buttonState1;            
int buttonState2;           
int buttonState3;   
int buttonState4;              // the current reading from the input pin
int buttonState5;            
int buttonState6;           
int buttonState7;          
int lastButtonState = HIGH;  // the previous reading from the input pin
int lastButtonState1 = HIGH; 
int lastButtonState2 = HIGH;  
int lastButtonState3 = HIGH;            
int lastButtonState4 = HIGH;  // the previous reading from the input pin
int lastButtonState5 = HIGH; 
int lastButtonState6 = HIGH;  
int lastButtonState7 = HIGH; 
float pot1 = 0.0;
float pot2 = 0.0;
float pot3 = 0.0;
float pot4 = 0.0;

unsigned long lastDebounceTime = 0;  // the last time the output pin was toggled
unsigned long debounceDelay = 50;    // the debounce time; increase if the output flickers
float x, y, z;
float angleX = 0;
float angleY = 0;

//dtostrf was added from avr-libc, in order to convert the float value from accelerometer to a string that can be sent via serial json
char *dtostrf (double val, signed char width, unsigned char prec, char *sout) {
  char fmt[20];
  sprintf(fmt, "%%%d.%df", width, prec);
  sprintf(sout, fmt, val);
  return sout;
}

BLEService controlService("19B10040-E8F2-537E-4F6C-D104768A1214");
// Write: receive commands from p5.js
BLEStringCharacteristic commandChar("19b10041-e8f2-537e-4f6c-d104768a1214", BLEWrite,128);
// Notify: send status updates to p5.js
BLEStringCharacteristic statusChar("19b10042-e8f2-537e-4f6c-d104768a1214", BLENotify,128);

// BLEService streamService("19b10030-e8f2-537e-4f6c-d104768a1214");
// Use BLENotify to allow streaming
BLEStringCharacteristic tempChar("19b10031-e8f2-537e-4f6c-d104768a1214", BLENotify, 128);

void setup() {
  Serial.begin(9600);



  // while (!Serial) { 
  //   delay(10);
  // }

    
  BLE.begin();
  BLE.setLocalName("ArduinoBidirectional");
  BLE.setAdvertisedService(controlService);
  // BLE.setAdvertisedService(streamService);
  
  controlService.addCharacteristic(commandChar);
  controlService.addCharacteristic(statusChar);
  controlService.addCharacteristic(tempChar);

  BLE.addService(controlService);
  
  commandChar.writeValue("");
  statusChar.writeValue("");

  // BLE.addService(streamService);
  tempChar.writeValue("");

  BLE.advertise();


  // JsonDocument doc;


  // Serial.println("Adafruit MPR121 Capacitive Touch sensor test");


  if (!cap.begin(0x5A)) {
    // Serial.println("MPR121 not found, check wiring?");
    while (1);
  }
  // Serial.println("MPR121 found!");

  // Serial.println("Running auto configuration.");
  cap.setAutoconfig(true);

  if(!display.begin(SSD1306_SWITCHCAPVCC, SCREEN_ADDRESS)) {
    Serial.println(F("SSD1306 allocation failed"));
    for(;;); // Don't proceed, loop forever
  }

  pinMode(12, INPUT_PULLUP);
  pinMode(10, INPUT_PULLUP);
  pinMode(8, INPUT_PULLUP);
  pinMode(5, INPUT_PULLUP);
    pinMode(4, INPUT_PULLUP);
  pinMode(2, INPUT_PULLUP);
  pinMode(1, INPUT_PULLUP);
  pinMode(0, INPUT_PULLUP);

  
  if (!IMU.begin()) {
    Serial.println("Failed to initialize IMU!");
    while (1);
  }
  // Serial.println("Initialization complete.");
}

void loop() {
   BLEDevice central = BLE.central();
  
  if (central) {
    while (central.connected()) {
  JsonDocument doc;
  //debouncing was modified from https://docs.arduino.cc/built-in-examples/digital/Debounce/, I have made it work with multiple buttons
  //BUTTON LOGIC
  String json_command;
  String code_update;
// String potvalint;

  if (commandChar.written()) {
        code_update = commandChar.value();
        draw_text(code_update);
      }

  int reading = digitalRead(12);
  int reading1 = digitalRead(10);
  int reading2 = digitalRead(8);
  int reading3 = digitalRead(5);
  int reading4 = digitalRead(4);
  int reading5 = digitalRead(2);
  int reading6 = digitalRead(1);
  int reading7 = digitalRead(0);


  // check to see if you just pressed the button
  // (i.e. the input went from LOW to HIGH), and you've waited long enough
  // since the last press to ignore any noise:

  // If the switch changed, due to noise or pressing:
  if (reading != lastButtonState) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading1 != lastButtonState1) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading2 != lastButtonState2) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading3 != lastButtonState3) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading4 != lastButtonState4) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading5 != lastButtonState5) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading6 != lastButtonState6) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }

  if (reading7 != lastButtonState7) {
    // reset the debouncing timer
    lastDebounceTime = millis();
  }


  if ((millis() - lastDebounceTime) > debounceDelay) {
    // whatever the reading is at, it's been there for longer than the debounce
    // delay, so take it as the actual current state:

    // if the button state has changed:
    if (reading != buttonState) {
      buttonState = reading;
      // only toggle the LED if the new button state is HIGH
      while (buttonState == LOW) {
        //arduino is acting as a USB keyboard in addition to sending serial commands. This is so that I can trigger hotkeys within obs, for example next video, previous video, play, pause etc.
        // Keyboard.printf("m");
             
                  pot2 = analogRead(A6);
                pot2 = pot2/1024;
                pot2 = pot2*2;
                pot2 = pot2 -1;

                    dtostrf(pot2,6,2,potvalint);
                    sendstr = "2";
                    sendstr.concat(potvalint);
                    doc["KEY"] = sendstr;
                              // doc["KEY2"] = pinToLetter[i];
                                        // draw_text(str1);
                    json_command = "";
                    serializeJson(doc, json_command);
                  //  statusChar.writeValue(json_command);
                   tempChar.writeValue(json_command);
                  buttonState = digitalRead(12);
 
      }
    }
     if (reading1 != buttonState1) {
      buttonState1 = reading1;
      // only toggle the LED if the new button state is HIGH
      while (buttonState1 == LOW) {

                 pot4 = analogRead(A7);
                pot4 = pot4/1024;
                pot4 = pot4*2;
                pot4 = pot4 -1;

                    dtostrf(pot4,6,2,potvalint);
                    sendstr = "4";
                    sendstr.concat(potvalint);
                    doc["KEY"] = sendstr;
                              // doc["KEY2"] = pinToLetter[i];
                                        // draw_text(str1);
                    json_command = "";
                    serializeJson(doc, json_command);
                  //  statusChar.writeValue(json_command);
                   tempChar.writeValue(json_command);
                  buttonState1 = digitalRead(10);

              //  Keyboard.printf("n");
/**/
      // cap.begin(0x5A);
      //     cap.setAutoconfig(true);
      // Serial.println("trig");
   /*    while(digitalRead(10) == LOW){
                if (IMU.accelerationAvailable()) {
                  IMU.readAcceleration(x, y, z);

                  // Calculate tilt angles in degrees
                 angleY = atan2(y, sqrt(x * x + z * z)) * 2 / PI;
                  dtostrf(angleY,6,2,value);
                  // Serial.println(value);
                  sendstr = value;
                  doc["KEY"] = sendstr;
          // doc["KEY2"] = pinToLetter[i];
                    // draw_text(str1);

                  // serializeJson(doc, Serial);
                  // Serial.println();      

                   serializeJson(doc, Serial);
                  Serial.println();   
                  while (Serial.available() == 0) {}     
                  str2 = Serial.readStringUntil('\n');
                  draw_text(str2);   
                  // // Determine the tilting direction based on angleX and angleY
                  // Serial.print("Y = ");
                  // Serial.println(angleY);
                
                }
                
          }*/
      }
    }
     if (reading2 != buttonState2) {
      buttonState2 = reading2;
      // only toggle the LED if the new button state is HIGH
      if (buttonState2 == LOW) {
     
          while(digitalRead(8) == LOW){
                if (IMU.accelerationAvailable()) {
                  IMU.readAcceleration(x, y, z);

                  // Calculate tilt angles in degrees
                  angleX = (atan2(z, sqrt(y * y + x * x)) * 2 / PI);
                  

                  // // Determine the tilting direction based on angleX and angleY
                  // Serial.print("x = ");
                  // Serial.println(angleX);
                     dtostrf(angleX,6,2,value);
                    sendstr = "5";
                      sendstr.concat(value);

                    doc["KEY"] = sendstr;
                              // doc["KEY2"] = pinToLetter[i];
                                        // draw_text(str1);
                    json_command = "";
                  serializeJson(doc, json_command);
                   tempChar.writeValue(json_command);

 
                  // buttonState4 = digitalRead(4);
/*


                  Serial.println();  
                   while (Serial.available() == 0) {}     
                  str2 = Serial.readStringUntil('\n');
                  draw_text(str2);       */             
                        }
                
          }
      }
    }
     if (reading3 != buttonState3) {
      buttonState3 = reading3;
      // only toggle the LED if the new button state is HIGH
      if (buttonState3 == LOW) {
        doc["KEY"] = "M";
        json_command = "";
        serializeJson(doc, json_command);
            statusChar.writeValue(json_command);
/*
          Serial.println();  
          while (Serial.available() == 0) {}     
                  str2 = Serial.readStringUntil('\n');
                  draw_text(str2);   */
          // doc["KEY2"] = pinToLetter[i];
                    // draw_text(str1);

       
      }
    }

    if (reading4 != buttonState4) {
      buttonState4 = reading4;
      while (buttonState4 == LOW) {
                 pot1 = analogRead(A1);
                pot1 = pot1/1024;
                pot1 = pot1*2;
                pot1 = pot1 -1;

                    dtostrf(pot1,6,2,potvalint);
                    sendstr = "1";
                    sendstr.concat(potvalint);
                    doc["KEY"] = sendstr;
                              // doc["KEY2"] = pinToLetter[i];
                                        // draw_text(str1);
                    json_command = "";
                    serializeJson(doc, json_command);
                  //  statusChar.writeValue(json_command);
                   tempChar.writeValue(json_command);
                  buttonState4 = digitalRead(4);
      }
    }

    if (reading5 != buttonState5) {
      buttonState5 = reading5;
      while (digitalRead(2) == LOW) {

               cap.begin(0x5A);
          cap.setAutoconfig(true);

                  // // Determine the tilting direction based on angleX and angleY
                  // Serial.print("Y = ");
                  // Serial.println(angleY);
                
                }
                

      }
    }

    if (reading6 != buttonState6) {
      buttonState6 = reading6;
      while (buttonState6 == LOW) {
          
              if (IMU.accelerationAvailable()) {
                  IMU.readAcceleration(x, y, z);

                  // Calculate tilt angles in degrees
                 angleY = atan2(y, sqrt(x * x + z * z)) * 2 / PI;
                  dtostrf(angleY,6,2,value);
                  // Serial.println(value);
                      sendstr = "6";
                      sendstr.concat(value);

                    doc["KEY"] = sendstr;
                              // doc["KEY2"] = pinToLetter[i];
                                        // draw_text(str1);
                    json_command = "";
                  serializeJson(doc, json_command);
                   tempChar.writeValue(json_command);


                   
                                     buttonState6 = digitalRead(1);


      }
    }

    if (reading7 != buttonState7) {
      buttonState7 = reading7;
      while (buttonState7 == LOW) {
      
   
                   pot3 = analogRead(A0);
                pot3 = pot3/1024;
                pot3 = pot3*2;
                pot3 = pot3 -1;

                    dtostrf(pot3,6,2,potvalint);
                    sendstr = "3";
                    sendstr.concat(potvalint);
                    doc["KEY"] = sendstr;
                              // doc["KEY2"] = pinToLetter[i];
                                        // draw_text(str1);
                    json_command = "";
                    serializeJson(doc, json_command);
                  //  statusChar.writeValue(json_command);
                   tempChar.writeValue(json_command);

                  buttonState7 = digitalRead(0);


      }
    }
  }

  // set the LED:

  // save the reading. Next time through the loop, it'll be the lastButtonState:
  lastButtonState = reading;
  lastButtonState1 = reading1;
  lastButtonState2 = reading2;
  lastButtonState3 = reading3;
    lastButtonState4 = reading4;
  lastButtonState5 = reading5;
  lastButtonState6 = reading6;
  lastButtonState7 = reading7;

//TOUCH LOGIC


  currtouched = cap.touched();
 
  if (modifierPin == -1){
    for (uint8_t i=0; i<12; i++){
    if ((currtouched & _BV(i)) && !(lasttouched & _BV(i))){
              modifierPin = i;
              sequenceLength = 0;
              tapSequence[sequenceLength] = i; 
              sequenceLength++;
              break; 
    }
    }
  }

  else {

   if (!(currtouched & _BV(modifierPin)) && (lasttouched & _BV(modifierPin))) {
      
    if (sequenceLength < 2){
       str1[0] = pinToLetter[modifierPin];
          str1[1] = '\0';
         doc["KEY"] = str1;
          // doc["KEY2"] = "null";

        json_command = "";
            serializeJson(doc, json_command);
            statusChar.writeValue(json_command);
/*
        while (Serial.available() == 0) {}     
              str2 = Serial.readStringUntil('\n');
              draw_text(str2);
              */
   }
       modifierPin = -1;
   }
  else {
   
      for (uint8_t i =0; i<12; i++)
      {
        if (i == modifierPin) continue;
        if ((currtouched & _BV(i)) && !(lasttouched & _BV(i))){
            // Serial.print(pinToLetter[modifierPin]);
            // Serial.println(pinToLetter[i]);
          str1[0] = pinToLetter[modifierPin];
          str1[1] = pinToLetter[i];
                    str1[2] = '\0';

          doc["KEY"] = str1;
          // doc["KEY2"] = pinToLetter[i];
                    // draw_text(str1);
      json_command = "";
        serializeJson(doc, json_command);
            statusChar.writeValue(json_command);

      //    while (Serial.available() == 0) {}     
       //   str2 = Serial.readStringUntil('\n');
         // draw_text(str2);
            sequenceLength = 2;

                    //  

      
          
        }

      }
  
    // modifierPin = -1; 
  }

  }

  // reset our state
  lasttouched = currtouched;

  delay(10);

    }
}
}
void draw_text(String x){
    display.clearDisplay();
  display.setTextSize(1);             // Normal 1:1 pixel scale
  display.setTextColor(SSD1306_WHITE);        // Draw white text
  display.setCursor(0,0);             // Start at top-left corner
  display.println(x);
    display.display();
  delay(100);
}


void testdrawchar(void) {
  display.clearDisplay();

  display.setTextSize(1);      // Normal 1:1 pixel scale
  display.setTextColor(SSD1306_WHITE); // Draw white text
  display.setCursor(0, 0);     // Start at top-left corner
  display.cp437(true);         // Use full 256 char 'Code Page 437' font

  // Not all the characters will fit on the display. This is normal.
  // Library will draw what it can and the rest will be clipped.
  for(int16_t i=0; i<256; i++) {
    if(i == '\n') display.write(' ');
    else          display.write(i);
  }

  display.display();
  delay(2000);
}

void testdrawstyles(void) {
  display.clearDisplay();

  display.setTextSize(1);             // Normal 1:1 pixel scale
  display.setTextColor(SSD1306_WHITE);        // Draw white text
  display.setCursor(0,0);             // Start at top-left corner
  display.println(F("Hello, world!"));

  display.setTextColor(SSD1306_BLACK, SSD1306_WHITE); // Draw 'inverse' text
  display.println(3.141592);

  display.setTextSize(2);             // Draw 2X-scale text
  display.setTextColor(SSD1306_WHITE);
  display.print(F("0x")); display.println(0xDEADBEEF, HEX);

  display.display();
  delay(2000);
}

void testscrolltext(void) {
  display.clearDisplay();

  display.setTextSize(2); // Draw 2X-scale text
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(10, 0);
  display.println(F("scroll"));
  display.display();      // Show initial text
  delay(100);

  // Scroll in various directions, pausing in-between:
  display.startscrollright(0x00, 0x0F);
  delay(2000);
  display.stopscroll();
  delay(1000);
  display.startscrollleft(0x00, 0x0F);
  delay(2000);
  display.stopscroll();
  delay(1000);
  display.startscrolldiagright(0x00, 0x07);
  delay(2000);
  display.startscrolldiagleft(0x00, 0x07);
  delay(2000);
  display.stopscroll();
  delay(1000);
}

