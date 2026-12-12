package com.hanare.dto.response;

import java.util.*;
import java.time.*;
import com.hanare.dto.request.*;

public record Phase2PagePageDto<T>(List<T> items,int total,int page,int size) {}
